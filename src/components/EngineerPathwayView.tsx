import { useState } from 'react';
import {
  CheckSquare,
  Plus,
  Square,
  Trash2,
  UserPlus,
  ArrowUpRight,
} from 'lucide-react';
import {
  PATHWAY_STAGES,
  PLATFORMS,
  SKILL_LEVEL_LABELS,
} from '../data/controlsData';
import {
  EngineerMember,
  MilestoneType,
  PathwayMilestone,
  PathwayStageId,
  PlatformId,
} from '../types/controls';
import { computeEngineerProgress } from '../utils/suggestions';
import { EngineerAvatar } from './EngineerAvatar';
import { PathwayTrackVisual } from './PathwayTrackVisual';

interface EngineerPathwayViewProps {
  engineers: EngineerMember[];
  selectedEngineerId: string;
  highlightedMilestoneId?: string | null;
  onSelectEngineer: (id: string) => void;
  onToggleMilestone: (engineerId: string, milestoneId: string) => void;
  onAddMilestone: (
    engineerId: string,
    milestone: Omit<PathwayMilestone, 'id' | 'completed'>
  ) => void;
  onDeleteMilestone: (engineerId: string, milestoneId: string) => void;
  onToggleOnCall: (engineerId: string) => void;
  onAddEngineer: (newMember: {
    name: string;
    role: string;
    location: string;
    shift: EngineerMember['shift'];
    primaryStack: string;
    targetCrossTrain: string;
  }) => void;
}

export function EngineerPathwayView({
  engineers,
  selectedEngineerId,
  highlightedMilestoneId,
  onSelectEngineer,
  onToggleMilestone,
  onAddMilestone,
  onDeleteMilestone,
  onToggleOnCall,
  onAddEngineer,
}: EngineerPathwayViewProps) {
  const [stageFilter, setStageFilter] = useState<PathwayStageId | 'all'>('all');
  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);

  // Add Milestone form state
  const [msTitle, setMsTitle] = useState('');
  const [msStage, setMsStage] = useState<PathwayStageId>('cross_train');
  const [msPlatform, setMsPlatform] = useState<PlatformId>('beckhoff');
  const [msType, setMsType] = useState<MilestoneType>('Lab Drill');
  const [msHours, setMsHours] = useState(4);
  const [msImpact, setMsImpact] = useState('');

  // Add Member form state
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('Controls Support Engineer I');
  const [newLocation, setNewLocation] = useState('Remote (US)');
  const [newShift, setNewShift] =
    useState<EngineerMember['shift']>('First Shift (06:00–14:30)');
  const [newPrimary, setNewPrimary] = useState('Rockwell Studio 5000');
  const [newTarget, setNewTarget] = useState('Siemens TIA Portal');

  const engineer =
    engineers.find((e) => e.id === selectedEngineerId) ?? engineers[0];

  if (!engineer) {
    return null;
  }

  const prog = computeEngineerProgress(engineer);

  // Tailored suggestions for this specific engineer
  const weakestPlatforms = PLATFORMS.filter(
    (p) => engineer.skills[p.id] < 3
  ).sort((a, b) => engineer.skills[a.id] - engineer.skills[b.id]);

  const nextPendingMilestones = engineer.milestones.filter((m) => !m.completed);

  const visibleStages =
    stageFilter === 'all'
      ? PATHWAY_STAGES
      : PATHWAY_STAGES.filter((s) => s.id === stageFilter);

  const handleCreateMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msTitle.trim()) return;
    onAddMilestone(engineer.id, {
      stageId: msStage,
      title: msTitle.trim(),
      platformId: msPlatform,
      type: msType,
      estimatedHours: Math.max(1, Number(msHours) || 2),
      impactNote:
        msImpact.trim() ||
        'Closes multi-platform support gap and increases shift redundancy.',
    });
    setMsTitle('');
    setMsImpact('');
    setShowAddMilestone(false);
  };

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddEngineer({
      name: newName.trim(),
      role: newRole.trim() || 'Controls Support Engineer I',
      location: newLocation.trim() || 'Remote (US)',
      shift: newShift,
      primaryStack: newPrimary.trim() || 'Rockwell Studio 5000',
      targetCrossTrain: newTarget.trim() || 'Siemens TIA Portal',
    });
    setNewName('');
    setShowAddMember(false);
  };

  return (
    <div className="space-y-6">
      {/* Team Member Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {engineers.map((member) => {
            const mProg = computeEngineerProgress(member);
            const active = member.id === engineer.id;
            return (
              <button
                key={member.id}
                type="button"
                onClick={() => {
                  onSelectEngineer(member.id);
                  setStageFilter('all');
                }}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <EngineerAvatar
                  src={member.avatarUrl}
                  name={member.name}
                  sizeClass="w-7 h-7"
                />
                <span className="text-xs font-medium">{member.name}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active
                      ? 'text-slate-300 dark:text-slate-600'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {mProg.pct}%
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowAddMember((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-400 transition-colors whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Add Team Member</span>
        </button>
      </div>

      {/* Add Team Member Inline Drawer */}
      {showAddMember && (
        <form
          onSubmit={handleCreateMember}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Onboard Controls Engineer to Cross-Training Program
            </h3>
            <button
              type="button"
              onClick={() => setShowAddMember(false)}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Jordan Patel"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Role Title
              </label>
              <input
                type="text"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Assigned Shift
              </label>
              <select
                value={newShift}
                onChange={(e) =>
                  setNewShift(e.target.value as EngineerMember['shift'])
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="First Shift (06:00–14:30)">
                  First Shift (06:00–14:30)
                </option>
                <option value="Second Shift (14:00–22:30)">
                  Second Shift (14:00–22:30)
                </option>
                <option value="Global Escalation Rotation">
                  Global Escalation Rotation
                </option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Location
              </label>
              <input
                type="text"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Primary Stack
              </label>
              <input
                type="text"
                value={newPrimary}
                onChange={(e) => setNewPrimary(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Target Cross-Train Stack
              </label>
              <input
                type="text"
                value={newTarget}
                onChange={(e) => setNewTarget(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              Generate Onboarding Pathway
            </button>
          </div>
        </form>
      )}

      {/* Selected Engineer Profile Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <EngineerAvatar
              src={engineer.avatarUrl}
              name={engineer.name}
              sizeClass="w-16 h-16"
            />
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                {engineer.name}
              </h2>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>{engineer.role}</span>
                <span aria-hidden="true">·</span>
                <span>{engineer.location}</span>
                <span aria-hidden="true">·</span>
                <span>{engineer.shift}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {engineer.tenureYears} yrs tenure
                </span>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-2">
                Primary: <span className="font-medium">{engineer.primaryStack}</span>
                <span className="mx-2 text-slate-400">/</span>
                Cross-Train Goal:{' '}
                <span className="font-medium text-blue-600 dark:text-blue-400">
                  {engineer.targetCrossTrain}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Milestones Done
              </div>
              <div className="font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {prog.completed}/{prog.total}{' '}
                <span className="text-xs font-normal text-slate-500">
                  ({prog.pct}%)
                </span>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Remaining Effort
              </div>
              <div className="font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {prog.remainingHours}h
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Active Tickets
              </div>
              <div className="font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {engineer.activeTickets}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggleOnCall(engineer.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                engineer.onCallReady
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 hover:bg-amber-100'
              }`}
            >
              {engineer.onCallReady ? 'On-Call: Cleared' : 'On-Call: In Training'}
            </button>
          </div>
        </div>
      </div>

      {/* Connected Visual Pathway Track */}
      <PathwayTrackVisual
        milestones={engineer.milestones}
        activeStageFilter={stageFilter}
        onSelectStage={setStageFilter}
      />

      {/* Main Content Split: Checklists (8 cols) + Tailored Coaching Suggestions (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Pathway Milestones & Verification Checklists
            </h3>
            <button
              type="button"
              onClick={() => setShowAddMilestone((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Milestone</span>
            </button>
          </div>

          {showAddMilestone && (
            <form
              onSubmit={handleCreateMilestone}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Assign Custom Milestone for {engineer.name}
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddMilestone(false)}
                  className="text-xs text-slate-500 hover:text-slate-700"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Milestone Action Item
                  </label>
                  <input
                    type="text"
                    required
                    value={msTitle}
                    onChange={(e) => setMsTitle(e.target.value)}
                    placeholder="e.g., Complete TwinCAT 3 EtherCAT master diagnostics lab"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Pathway Stage
                  </label>
                  <select
                    value={msStage}
                    onChange={(e) => setMsStage(e.target.value as PathwayStageId)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  >
                    {PATHWAY_STAGES.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.order}. {st.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Target Platform / Stack
                  </label>
                  <select
                    value={msPlatform}
                    onChange={(e) => setMsPlatform(e.target.value as PlatformId)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  >
                    {PLATFORMS.map((pl) => (
                      <option key={pl.id} value={pl.id}>
                        {pl.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Verification Method
                  </label>
                  <select
                    value={msType}
                    onChange={(e) => setMsType(e.target.value as MilestoneType)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Lab Drill">Lab Drill</option>
                    <option value="Live Shadow">Live Shadow</option>
                    <option value="SOP Authoring">SOP Authoring</option>
                    <option value="Solo Sign-Off">Solo Sign-Off</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Estimated Hours
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={msHours}
                    onChange={(e) => setMsHours(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Operational Impact Note
                  </label>
                  <input
                    type="text"
                    value={msImpact}
                    onChange={(e) => setMsImpact(e.target.value)}
                    placeholder="How does this reduce risk or improve site MTTR?"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                >
                  Add to Pathway
                </button>
              </div>
            </form>
          )}

          {visibleStages.map((stage) => {
            const items = engineer.milestones.filter(
              (m) => m.stageId === stage.id
            );
            return (
              <div
                key={stage.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
              >
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      0{stage.order}. {stage.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {stage.subtitle}
                    </div>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {items.filter((i) => i.completed).length}/{items.length} done
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    No milestones assigned to this stage yet.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {items.map((item) => {
                      const plat = PLATFORMS.find(
                        (p) => p.id === item.platformId
                      );
                      const isHighlighted = highlightedMilestoneId === item.id;

                      return (
                        <div
                          key={item.id}
                          className={`p-4 sm:px-5 flex items-start gap-3.5 transition-colors ${
                            isHighlighted
                              ? 'bg-blue-50/70 dark:bg-blue-950/30'
                              : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/30'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              onToggleMilestone(engineer.id, item.id)
                            }
                            aria-label={
                              item.completed
                                ? `Mark ${item.title} incomplete`
                                : `Mark ${item.title} complete`
                            }
                            className="mt-0.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shrink-0"
                          >
                            {item.completed ? (
                              <CheckSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Square className="w-5 h-5" />
                            )}
                          </button>

                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  onToggleMilestone(engineer.id, item.id)
                                }
                                className={`text-left text-sm font-medium transition-colors ${
                                  item.completed
                                    ? 'line-through text-slate-400 dark:text-slate-500'
                                    : 'text-slate-900 dark:text-slate-100'
                                }`}
                              >
                                {item.title}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onDeleteMilestone(engineer.id, item.id)
                                }
                                aria-label="Delete milestone"
                                className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span className="font-medium text-slate-700 dark:text-slate-300">
                                {plat?.shortName ?? item.platformId}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{item.type}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {item.estimatedHours}h est.
                              </span>
                              {item.completed && item.verifiedBy && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-emerald-700 dark:text-emerald-400">
                                    Verified by {item.verifiedBy}
                                    {item.completedDate
                                      ? ` (${item.completedDate})`
                                      : ''}
                                  </span>
                                </>
                              )}
                            </div>

                            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                              {item.impactNote}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Column: Personalized Coaching & Platform Snapshot */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
              Coaching Suggestions for {engineer.name.split(' ')[0]}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Automated mentorship & cross-training pairings
            </p>

            <div className="space-y-4 divide-y divide-slate-200 dark:divide-slate-800">
              {nextPendingMilestones[0] ? (
                <div className="pt-1">
                  <div className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    Next Best Milestone
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {nextPendingMilestones[0].title}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {nextPendingMilestones[0].impactNote}
                  </p>
                </div>
              ) : (
                <div className="pt-1 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                  All assigned milestones completed. Ready for Stage 4 peer mentoring!
                </div>
              )}

              {weakestPlatforms.slice(0, 2).map((plat) => {
                const mentor = engineers.find(
                  (e) => e.id !== engineer.id && e.skills[plat.id] >= 3
                );
                return (
                  <div key={plat.id} className="pt-3.5">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Growth Opportunity ·{' '}
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {plat.name}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      Currently at Level {engineer.skills[plat.id]} (
                      {SKILL_LEVEL_LABELS[engineer.skills[plat.id]]}).{' '}
                      {mentor
                        ? `Pair with ${mentor.name} (L${mentor.skills[plat.id]}) for live ticket shadowing.`
                        : 'Schedule structured lab hours to build redundancy.'}
                    </p>
                    {mentor && (
                      <button
                        type="button"
                        onClick={() => onSelectEngineer(mentor.id)}
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700"
                      >
                        <span>View Mentor {mentor.name.split(' ')[0]}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Current Stack Profile
            </h3>
            <div className="space-y-3">
              {PLATFORMS.map((plat) => {
                const lvl = engineer.skills[plat.id];
                return (
                  <div key={plat.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-700 dark:text-slate-300 font-medium">
                        {plat.shortName}
                      </span>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        L{lvl} · {SKILL_LEVEL_LABELS[lvl]}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-1.5 rounded-sm ${
                            lvl >= step
                              ? lvl >= 3
                                ? 'bg-emerald-600 dark:bg-emerald-500'
                                : 'bg-blue-600 dark:bg-blue-500'
                              : 'bg-slate-200 dark:bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
