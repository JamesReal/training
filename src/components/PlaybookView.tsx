import { useState } from 'react';
import { CheckSquare, Square } from 'lucide-react';

interface GovernanceItem {
  id: string;
  title: string;
  owner: string;
  cadence: string;
  checked: boolean;
}

const INITIAL_GOVERNANCE: GovernanceItem[] = [
  {
    id: 'gov-1',
    title: 'Pre-edit AssetCentre / Octoplant PLC archive diff verified before online logic changes',
    owner: 'Assigned Lead Engineer',
    cadence: 'Every P1/P2 Production Edit',
    checked: true,
  },
  {
    id: 'gov-2',
    title: 'GuardLogix / TwinSAFE / PROFIsafe safety signature integrity verified post-patch',
    owner: 'Safety-Cleared Controls Engineer',
    cadence: 'Every Safety Subsystem Touch',
    checked: true,
  },
  {
    id: 'gov-3',
    title: 'Cross-training shadow debrief & pathway milestone logged in ControlsPath within 24h',
    owner: 'Team Manager & Mentor SME',
    cadence: 'Per Paired Escalation',
    checked: true,
  },
  {
    id: 'gov-4',
    title: 'Jira-to-Salesforce Root Cause Analysis (RCA) published for P1/P2 customer incidents',
    owner: 'Incident Lead',
    cadence: 'Within 48h of Resolution',
    checked: false,
  },
  {
    id: 'gov-5',
    title: 'Bi-weekly multi-platform lab drill & single-point-of-failure review across shifts',
    owner: 'Team Manager',
    cadence: 'Bi-Weekly Operations Cadence',
    checked: false,
  },
];

const CADENCE_PHASES = [
  {
    phase: 'Days 1–30',
    title: 'Baseline Audit & SOP Hygiene',
    focus: 'Audit installed customer platforms, lock down PLC version control (AssetCentre / Octoplant), and baseline every engineer across L0–L4.',
    metric: '100% team skills matrix mapped & P1 triage SLA standardized',
  },
  {
    phase: 'Days 31–60',
    title: 'Targeted Cross-Training Sprints',
    focus: 'Pair Level 4 SMEs with Level 1–2 engineers on single-point-of-failure stacks (TwinCAT 3, AS/RS, Robotics/AMR) via live shadowing & lab drills.',
    metric: 'Eliminate all ≤1 Independent responder risk stacks',
  },
  {
    phase: 'Days 61–90',
    title: 'Autonomous Multi-Platform Coverage',
    focus: 'Graduate cross-trained engineers via Solo Sign-Off drills, balance Jira/Salesforce ticket loads evenly across shifts, and sustain continuous improvement.',
    metric: '≥ 3 Independent responders per critical PLC stack across global shifts',
  },
];

export function PlaybookView() {
  const [checklist, setChecklist] =
    useState<GovernanceItem[]>(INITIAL_GOVERNANCE);

  const toggleItem = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const completedCount = checklist.filter((i) => i.checked).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Cross-Training Program Architecture & SOP Governance
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Structured 30/60/90-day leadership framework for scaling multi-platform controls support resilience
        </p>
      </div>

      {/* 30-60-90 Day Rollout Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CADENCE_PHASES.map((item, idx) => (
          <div
            key={item.phase}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
          >
            <div>
              <div className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                0{idx + 1}. {item.phase}
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-1.5">
                {item.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                {item.focus}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
              <span className="text-slate-500 dark:text-slate-400">
                Exit Gate:{' '}
              </span>
              <span className="font-medium">{item.metric}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Measurable KPI Benchmarks */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
          Controls Support Program KPIs
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
          <div className="pt-2 sm:pt-0 sm:pr-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Platform Redundancy Target
            </div>
            <div className="font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-1">
              ≥ 3 Engineers
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Level 3+ Independent per critical stack
            </div>
          </div>
          <div className="pt-3 sm:pt-0 sm:px-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              P1 Initial Response SLA
            </div>
            <div className="font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-1">
              ≤ 15 min
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Direct controls triage across shifts
            </div>
          </div>
          <div className="pt-3 sm:pt-0 sm:px-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              VCS Archive Compliance
            </div>
            <div className="font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-1">
              100%
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              AssetCentre / Octoplant diff logged
            </div>
          </div>
          <div className="pt-3 sm:pt-0 sm:pl-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Cross-Training Velocity
            </div>
            <div className="font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-1">
              2 Certs / Qtr
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Secondary stack upgrades per engineer
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Governance & Change Control Checklist */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Change Management & Escalation Governance Audit
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Operational standards enforced across post-commissioned customer sites
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
            {completedCount}/{checklist.length} verified
          </span>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {checklist.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleItem(item.id)}
              className="w-full text-left px-6 py-4 flex items-start gap-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
            >
              {item.checked ? (
                <CheckSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <div
                  className={`text-sm font-medium ${
                    item.checked
                      ? 'text-slate-500 dark:text-slate-400 line-through'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {item.title}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Owner: {item.owner} · Cadence: {item.cadence}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
