import { useState } from 'react';
import { CheckCircle2, Plus, ArrowRight, ShieldAlert } from 'lucide-react';
import { PLATFORMS } from '../data/controlsData';
import {
  EngineerMember,
  IncidentScenario,
  PlatformId,
} from '../types/controls';
import { matchEngineersForIncident } from '../utils/suggestions';
import { EngineerAvatar } from './EngineerAvatar';

interface EscalationMatcherViewProps {
  engineers: EngineerMember[];
  incidents: IncidentScenario[];
  onDispatchIncident: (
    incidentId: string,
    leadId: string,
    shadowId?: string
  ) => void;
  onResolveIncident: (incidentId: string) => void;
  onCreateIncident: (incident: {
    siteName: string;
    severity: IncidentScenario['severity'];
    summary: string;
    requiredPlatforms: PlatformId[];
  }) => void;
  onNavigateEngineer: (engineerId: string) => void;
}

export function EscalationMatcherView({
  engineers,
  incidents,
  onDispatchIncident,
  onResolveIncident,
  onCreateIncident,
  onNavigateEngineer,
}: EscalationMatcherViewProps) {
  const [selectedId, setSelectedId] = useState<string>(incidents[0]?.id ?? '');
  const [showNewForm, setShowNewForm] = useState(false);

  const [siteName, setSiteName] = useState('');
  const [severity, setSeverity] =
    useState<IncidentScenario['severity']>('P1 Critical');
  const [summary, setSummary] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformId[]>([
    'beckhoff',
    'asrs',
  ]);

  const activeIncident =
    incidents.find((i) => i.id === selectedId) ?? incidents[0];

  const recommendation = activeIncident
    ? matchEngineersForIncident(activeIncident, engineers)
    : null;

  const togglePlatform = (pid: PlatformId) => {
    setSelectedPlatforms((prev) =>
      prev.includes(pid) ? prev.filter((p) => p !== pid) : [...prev, pid]
    );
  };

  const handleSubmitIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteName.trim() || !summary.trim() || selectedPlatforms.length === 0) {
      return;
    }
    onCreateIncident({
      siteName: siteName.trim(),
      severity,
      summary: summary.trim(),
      requiredPlatforms: selectedPlatforms,
    });
    setSiteName('');
    setSummary('');
    setShowNewForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Escalation Triage & Cross-Training Pair Dispatcher
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Matches live site incidents to the optimal primary responder and a peer cross-training shadow based on current skills and ticket queue load
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Simulate New Escalation</span>
        </button>
      </div>

      {showNewForm && (
        <form
          onSubmit={handleSubmitIncident}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Log Customer Site Escalation Scenario
            </h3>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Distribution Center / Site Name
              </label>
              <input
                type="text"
                required
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="e.g., Northeast Parcel Hub (EWR-03)"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Severity
              </label>
              <select
                value={severity}
                onChange={(e) =>
                  setSeverity(e.target.value as IncidentScenario['severity'])
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="P1 Critical">P1 Critical</option>
                <option value="P2 High">P2 High</option>
                <option value="P3 Standard">P3 Standard</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Symptom & Diagnostic Summary
              </label>
              <input
                type="text"
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="e.g., Palletizing robot cell faulted on PROFINET safety interlock during peak sort"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="md:col-span-3">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                Required Controls Platforms (Select 1 or more)
              </div>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((p) => {
                  const active = selectedPlatforms.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePlatform(p.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {p.shortName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              Run Responder Match
            </button>
          </div>
        </form>
      )}

      {/* Two-Column Split: Queue (5 cols) + Match Analysis & Dispatch (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Active Escalation Queue
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {incidents.filter((i) => i.status !== 'Resolved').length} open
            </span>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {incidents.map((inc) => {
              const isSelected = activeIncident?.id === inc.id;
              return (
                <button
                  key={inc.id}
                  type="button"
                  onClick={() => setSelectedId(inc.id)}
                  className={`w-full text-left p-4 transition-colors ${
                    isSelected
                      ? 'bg-blue-50/70 dark:bg-blue-950/30'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-1">
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {inc.ticketKey} ·{' '}
                      <span
                        className={
                          inc.severity === 'P1 Critical'
                            ? 'text-red-600 dark:text-red-400'
                            : inc.severity === 'P2 High'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-slate-600 dark:text-slate-400'
                        }
                      >
                        {inc.severity}
                      </span>
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        inc.status === 'Resolved'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : inc.status === 'Dispatched'
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {inc.status}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {inc.siteName}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                    {inc.summary}
                  </p>
                  <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                    Stacks:{' '}
                    {inc.requiredPlatforms
                      .map(
                        (pid) =>
                          PLATFORMS.find((p) => p.id === pid)?.shortName ?? pid
                      )
                      .join(' · ')}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Optimal Dispatch Engine */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          {!activeIncident || !recommendation ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              Select an incident from the queue to calculate optimal responder pairing.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {activeIncident.ticketKey}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-medium ${
                        activeIncident.severity === 'P1 Critical'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {activeIncident.severity}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Status: {activeIncident.status}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {activeIncident.siteName}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                    {activeIncident.summary}
                  </p>
                </div>

                {activeIncident.severity === 'P1 Critical' && (
                  <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                )}
              </div>

              {/* Required Stacks */}
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  Required Competencies Evaluated
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {activeIncident.requiredPlatforms.map((pid) => {
                    const plat = PLATFORMS.find((p) => p.id === pid);
                    const leadLvl = recommendation.lead.skills[pid];
                    const shadowLvl = recommendation.shadow?.skills[pid] ?? 0;
                    return (
                      <div
                        key={pid}
                        className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                      >
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {plat?.shortName ?? pid}
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          <span>Lead: L{leadLvl}</span>
                          {recommendation.shadow && (
                            <span>Shadow: L{shadowLvl}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recommended Pairing */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                      Recommended Primary Lead
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">
                      Match Index {recommendation.leadScore}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <EngineerAvatar
                      src={recommendation.lead.avatarUrl}
                      name={recommendation.lead.name}
                      sizeClass="w-11 h-11"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {recommendation.lead.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {recommendation.lead.shift.split(' (')[0]}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-3">
                    {recommendation.leadReason}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigateEngineer(recommendation.lead.id)}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700"
                  >
                    <span>Inspect Pathway</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {recommendation.shadow && (
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Optimal Cross-Training Shadow
                      </span>
                      <span className="font-mono tabular-nums text-slate-500">
                        Live Shadowing
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <EngineerAvatar
                        src={recommendation.shadow.avatarUrl}
                        name={recommendation.shadow.name}
                        sizeClass="w-11 h-11"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {recommendation.shadow.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {recommendation.shadow.shift.split(' (')[0]}
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-3">
                      {recommendation.shadowReason}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigateEngineer(recommendation.shadow!.id)
                      }
                      className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700"
                    >
                      <span>View Shadow Milestones</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {activeIncident.status === 'Dispatched'
                    ? 'Pair currently dispatched on active escalation.'
                    : activeIncident.status === 'Resolved'
                      ? 'Escalation closed and RCA logged.'
                      : 'Dispatching assigns the primary ticket and records a cross-training shadow session.'}
                </div>
                <div className="flex items-center gap-2">
                  {activeIncident.status === 'Open' && (
                    <button
                      type="button"
                      onClick={() =>
                        onDispatchIncident(
                          activeIncident.id,
                          recommendation.lead.id,
                          recommendation.shadow?.id
                        )
                      }
                      className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
                    >
                      Dispatch Lead & Shadow Pair
                    </button>
                  )}
                  {activeIncident.status === 'Dispatched' && (
                    <button
                      type="button"
                      onClick={() => onResolveIncident(activeIncident.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Incident Resolved</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
