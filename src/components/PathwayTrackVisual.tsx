import { Check, CircleDot, Lock } from 'lucide-react';
import { PATHWAY_STAGES } from '../data/controlsData';
import { PathwayMilestone, PathwayStageId } from '../types/controls';

interface PathwayTrackVisualProps {
  milestones: PathwayMilestone[];
  activeStageFilter: PathwayStageId | 'all';
  onSelectStage: (stage: PathwayStageId | 'all') => void;
}

export function PathwayTrackVisual({
  milestones,
  activeStageFilter,
  onSelectStage,
}: PathwayTrackVisualProps) {
  const stageStats = PATHWAY_STAGES.map((stage) => {
    const items = milestones.filter((m) => m.stageId === stage.id);
    const done = items.filter((m) => m.completed).length;
    const total = items.length;
    const isComplete = total > 0 && done === total;
    return {
      ...stage,
      done,
      total,
      isComplete,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  });

  // Find first incomplete stage to mark as Current Focus
  const firstIncompleteIndex = stageStats.findIndex((s) => !s.isComplete);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Progression Pathway Map
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Select a stage node to filter checklist milestones or view full track
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectStage('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
            activeStageFilter === 'all'
              ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
              : 'bg-transparent text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
          }`}
        >
          Show All Stages
        </button>
      </div>

      {/* Connected Node Pipeline */}
      <div className="relative grid grid-cols-1 md:grid-cols-4 gap-4">
        {stageStats.map((stage, idx) => {
          const isActiveFocus = idx === firstIncompleteIndex;
          const isQueued = firstIncompleteIndex !== -1 && idx > firstIncompleteIndex && stage.done === 0;
          const isSelected = activeStageFilter === stage.id;
          const prevComplete = idx > 0 && stageStats[idx - 1].isComplete;

          return (
            <div key={stage.id} className="relative flex flex-col">
              {/* Connector line on desktop between nodes */}
              {idx < stageStats.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden md:block absolute top-5 left-[calc(50%+20px)] right-[calc(-50%+20px)] h-0.5 z-0"
                >
                  <div
                    className={`h-full w-full transition-colors ${
                      stage.isComplete
                        ? 'bg-emerald-500 dark:bg-emerald-400'
                        : prevComplete || isActiveFocus
                          ? 'bg-blue-300 dark:bg-blue-700'
                          : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  onSelectStage(isSelected ? 'all' : stage.id)
                }
                className={`relative z-10 text-left rounded-xl p-4 border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30 dark:border-blue-500'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center border text-xs font-mono font-semibold ${
                      stage.isComplete
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : isActiveFocus
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {stage.isComplete ? (
                      <Check className="w-4 h-4" />
                    ) : isActiveFocus ? (
                      <CircleDot className="w-4 h-4" />
                    ) : isQueued ? (
                      <Lock className="w-3.5 h-3.5" />
                    ) : (
                      `0${stage.order}`
                    )}
                  </div>

                  <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                    {stage.done}/{stage.total}
                  </span>
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Stage {stage.order} ·{' '}
                  <span
                    className={
                      stage.isComplete
                        ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                        : isActiveFocus
                          ? 'text-blue-700 dark:text-blue-400 font-medium'
                          : 'text-slate-500 dark:text-slate-400'
                    }
                  >
                    {stage.isComplete
                      ? 'Cleared'
                      : isActiveFocus
                        ? 'Active Focus'
                        : isQueued
                          ? 'Up Next'
                          : 'In Progress'}
                  </span>
                </div>

                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug mb-3">
                  {stage.title}
                </div>

                {/* Progress hairline bar */}
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      stage.isComplete
                        ? 'bg-emerald-600 dark:bg-emerald-500'
                        : 'bg-blue-600 dark:bg-blue-500'
                    }`}
                    style={{ width: `${stage.pct}%` }}
                  />
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
