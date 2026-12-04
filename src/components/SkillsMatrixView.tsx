import { useState } from 'react';
import { Search } from 'lucide-react';
import { PLATFORMS, SKILL_LEVEL_LABELS } from '../data/controlsData';
import {
  EngineerMember,
  PlatformDefinition,
  PlatformId,
  SkillLevel,
} from '../types/controls';
import { PlatformCoverageSummary } from '../utils/suggestions';
import { EngineerAvatar } from './EngineerAvatar';

interface SkillsMatrixViewProps {
  engineers: EngineerMember[];
  coverage: PlatformCoverageSummary[];
  focusedPlatformId?: PlatformId | null;
  onUpdateSkill: (
    engineerId: string,
    platformId: PlatformId,
    level: SkillLevel
  ) => void;
  onSelectEngineer: (engineerId: string) => void;
}

type CategoryFilter = 'All' | PlatformDefinition['category'];

const CATEGORIES: CategoryFilter[] = [
  'All',
  'PLC Platform',
  'Software & SCADA',
  'Automation Subsystem',
  'Operations & Process',
];

export function SkillsMatrixView({
  engineers,
  coverage,
  focusedPlatformId,
  onUpdateSkill,
  onSelectEngineer,
}: SkillsMatrixViewProps) {
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const visiblePlatforms = PLATFORMS.filter(
    (p) => category === 'All' || p.category === category
  );

  const visibleEngineers = engineers.filter(
    (e) =>
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.primaryStack.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const cycleLevel = (current: SkillLevel): SkillLevel => {
    return ((current + 1) % 5) as SkillLevel;
  };

  const levelCellStyle = (lvl: SkillLevel) => {
    switch (lvl) {
      case 4:
        return 'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500';
      case 3:
        return 'bg-blue-600 text-white border-blue-600 dark:bg-blue-500 dark:border-blue-500';
      case 2:
        return 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700';
      case 1:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700';
      default:
        return 'bg-white dark:bg-slate-950 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-slate-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar: Category Filter & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter engineer or stack..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Legend Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-4 text-xs">
        <span className="text-slate-600 dark:text-slate-400">
          Click any matrix cell to advance proficiency level and recalculate coverage risks live.
        </span>
        <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-300">
          <span className="font-mono">L0 Unassigned</span>
          <span className="font-mono">L1 Shadowing</span>
          <span className="font-mono text-amber-700 dark:text-amber-400">
            L2 Assisted
          </span>
          <span className="font-mono text-blue-600 dark:text-blue-400 font-medium">
            L3 Independent
          </span>
          <span className="font-mono text-emerald-600 dark:text-emerald-400 font-medium">
            L4 Mentor / SME
          </span>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
                <th className="py-3.5 px-5 text-xs font-semibold text-slate-700 dark:text-slate-300 min-w-[210px]">
                  Controls Engineer
                </th>
                {visiblePlatforms.map((plat) => {
                  const isFocused = focusedPlatformId === plat.id;
                  return (
                    <th
                      key={plat.id}
                      className={`py-3.5 px-3 text-center text-xs font-semibold min-w-[116px] ${
                        isFocused
                          ? 'bg-blue-50/80 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div>{plat.shortName}</div>
                      <div className="text-[11px] font-normal text-slate-400 dark:text-slate-500 mt-0.5">
                        Target: {plat.targetIndependentCount} L3+
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {visibleEngineers.length === 0 ? (
                <tr>
                  <td
                    colSpan={visiblePlatforms.length + 1}
                    className="py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No engineers match "{searchQuery}".
                  </td>
                </tr>
              ) : (
                visibleEngineers.map((eng) => (
                  <tr
                    key={eng.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3 px-5">
                      <button
                        type="button"
                        onClick={() => onSelectEngineer(eng.id)}
                        className="flex items-center gap-3 text-left group"
                      >
                        <EngineerAvatar
                          src={eng.avatarUrl}
                          name={eng.name}
                          sizeClass="w-9 h-9"
                        />
                        <div>
                          <div className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {eng.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {eng.shift.split(' (')[0]}
                          </div>
                        </div>
                      </button>
                    </td>

                    {visiblePlatforms.map((plat) => {
                      const lvl = eng.skills[plat.id] ?? 0;
                      const isFocused = focusedPlatformId === plat.id;
                      return (
                        <td
                          key={plat.id}
                          className={`py-2.5 px-2 text-center ${
                            isFocused ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSkill(eng.id, plat.id, cycleLevel(lvl))
                            }
                            title={`${eng.name} · ${plat.name}: ${SKILL_LEVEL_LABELS[lvl]} (Click to advance)`}
                            className={`w-full py-2 px-2 rounded-lg border text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${levelCellStyle(
                              lvl
                            )}`}
                          >
                            <span className="font-mono font-semibold tabular-nums">
                              L{lvl}
                            </span>{' '}
                            <span className="hidden xl:inline text-[11px] opacity-90">
                              {lvl === 4
                                ? 'SME'
                                : lvl === 3
                                  ? 'Indep'
                                  : lvl === 2
                                    ? 'Assist'
                                    : lvl === 1
                                      ? 'Shadow'
                                      : 'None'}
                            </span>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>

            {/* Coverage Rollup Footer */}
            <tfoot>
              <tr className="border-t-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
                <td className="py-3.5 px-5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Redundancy Rollup (L3+ / Target)
                </td>
                {visiblePlatforms.map((plat) => {
                  const summary = coverage.find(
                    (c) => c.platformId === plat.id
                  );
                  if (!summary) return <td key={plat.id} />;
                  return (
                    <td key={plat.id} className="py-3.5 px-3 text-center">
                      <div className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {summary.independentCount}/{summary.targetCount}
                      </div>
                      <div
                        className={`text-[11px] font-medium mt-0.5 ${
                          summary.status === 'Nominal'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : summary.status === 'Watch'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-red-700 dark:text-red-400'
                        }`}
                      >
                        {summary.status}
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
