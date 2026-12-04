import { ArrowRight, AlertTriangle, CheckCircle2, Users } from 'lucide-react';
import {
  EngineerMember,
  ManagerSuggestion,
  PlatformId,
} from '../types/controls';
import {
  computeEngineerProgress,
  PlatformCoverageSummary,
} from '../utils/suggestions';
import { EngineerAvatar } from './EngineerAvatar';
import { PlatformRadarChart } from './PlatformRadarChart';

interface OverviewViewProps {
  engineers: EngineerMember[];
  coverage: PlatformCoverageSummary[];
  suggestions: ManagerSuggestion[];
  onNavigateEngineer: (engineerId: string, milestoneId?: string) => void;
  onNavigateMatrix: (platformId?: PlatformId) => void;
  onNavigateEscalations: () => void;
}

export function OverviewView({
  engineers,
  coverage,
  suggestions,
  onNavigateEngineer,
  onNavigateMatrix,
  onNavigateEscalations,
}: OverviewViewProps) {
  const totalMilestones = engineers.reduce(
    (sum, e) => sum + e.milestones.length,
    0
  );
  const completedMilestones = engineers.reduce(
    (sum, e) => sum + e.milestones.filter((m) => m.completed).length,
    0
  );
  const pathwayCompletionPct =
    totalMilestones > 0
      ? Math.round((completedMilestones / totalMilestones) * 100)
      : 0;

  const totalSkillSlots = engineers.length * coverage.length;
  const independentSlots = engineers.reduce(
    (sum, e) =>
      sum + Object.values(e.skills).filter((lvl) => lvl >= 3).length,
    0
  );
  const multiPlatformRatio =
    totalSkillSlots > 0
      ? Math.round((independentSlots / totalSkillSlots) * 100)
      : 0;

  const singlePointRisks = coverage.filter(
    (c) => c.status === 'Single-Point Risk'
  ).length;
  const onCallReadyCount = engineers.filter((e) => e.onCallReady).length;

  const handleSuggestionAction = (s: ManagerSuggestion) => {
    if (s.targetView === 'pathways' && s.targetEngineerId) {
      onNavigateEngineer(s.targetEngineerId, s.targetMilestoneId);
    } else if (s.targetView === 'matrix') {
      onNavigateMatrix(s.targetPlatformId);
    } else {
      onNavigateEscalations();
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip — 4 columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Program Pathway Completion
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {pathwayCompletionPct}%
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {completedMilestones}/{totalMilestones} milestones
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
              style={{ width: `${pathwayCompletionPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Independent Stack Coverage
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {multiPlatformRatio}%
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {independentSlots} L3+ certs
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Target ≥ 65% cross-platform independence
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Single-Point Risk Stacks
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span
              className={`font-mono text-2xl font-semibold tabular-nums ${
                singlePointRisks > 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {singlePointRisks}
            </span>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {singlePointRisks > 0 ? 'Action Required' : 'Zero Risks'}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Platforms with ≤ 1 solo responder
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            On-Call Escalation Roster
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {onCallReadyCount}/{engineers.length}
            </span>
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {onCallReadyCount >= 4 ? 'Healthy Rotation' : 'Expanding'}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            24/7 post-commissioned site coverage
          </div>
        </div>
      </div>

      {/* Middle Balanced 2-Column Split: Radar + Manager Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 flex">
          <div className="w-full flex flex-col">
            <PlatformRadarChart
              coverage={coverage}
              onSelectPlatform={(pid) => onNavigateMatrix(pid)}
            />
          </div>
        </div>

        <div className="lg:col-span-6 flex">
          <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Manager Action Suggestions
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Prioritized coaching, risk mitigation, and queue balance recommendations
                </p>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {suggestions.length} active
              </span>
            </div>

            {suggestions.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mb-2" />
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  All platform redundancy & workload targets nominal
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Continue periodic lab drills and SOP reviews.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800 flex-1">
                {suggestions.map((sug) => (
                  <div
                    key={sug.id}
                    className="py-4 first:pt-1 last:pb-1 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <span
                          className={`font-medium ${
                            sug.priority === 'High'
                              ? 'text-red-700 dark:text-red-400'
                              : sug.priority === 'Medium'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-blue-700 dark:text-blue-400'
                          }`}
                        >
                          {sug.priority} Priority
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{sug.category}</span>
                      </div>
                      {sug.priority === 'High' && (
                        <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                      )}
                    </div>

                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {sug.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {sug.rationale}
                    </p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => handleSuggestionAction(sug)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                      >
                        <span>{sug.actionLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Team Readiness Roster Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-slate-500" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Controls Support Team Readiness
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Select any engineer to inspect or update their cross-training pathway
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-950/40">
                <th className="py-3 px-6">Engineer</th>
                <th className="py-3 px-4">Primary & Target Cross-Train</th>
                <th className="py-3 px-4">Shift</th>
                <th className="py-3 px-4 text-right">L3+ Stacks</th>
                <th className="py-3 px-4 text-right">Active Tickets</th>
                <th className="py-3 px-4 w-44">Pathway Progress</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {engineers.map((eng) => {
                const prog = computeEngineerProgress(eng);
                return (
                  <tr
                    key={eng.id}
                    onClick={() => onNavigateEngineer(eng.id)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-6">
                      <div className="flex items-center gap-3">
                        <EngineerAvatar
                          src={eng.avatarUrl}
                          name={eng.name}
                          sizeClass="w-10 h-10"
                        />
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                            {eng.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {eng.role}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                        {eng.primaryStack}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Next: {eng.targetCrossTrain}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {eng.shift.split(' (')[0]} ·{' '}
                      <span
                        className={
                          eng.onCallReady
                            ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                            : 'text-amber-700 dark:text-amber-400 font-medium'
                        }
                      >
                        {eng.onCallReady ? 'On-Call Cleared' : 'In Training'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100">
                      {prog.independentPlatforms}/8
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums">
                      <span
                        className={
                          eng.activeTickets >= 7
                            ? 'text-amber-700 dark:text-amber-400 font-semibold'
                            : 'text-slate-900 dark:text-slate-100'
                        }
                      >
                        {eng.activeTickets}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-blue-600 dark:bg-blue-500"
                            style={{ width: `${prog.pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300 w-9 text-right">
                          {prog.pct}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigateEngineer(eng.id);
                        }}
                        className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 whitespace-nowrap"
                      >
                        Open Pathway
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
