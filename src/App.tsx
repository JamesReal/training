import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Download,
  GitBranch,
  Grid3X3,
  LayoutDashboard,
  Menu,
  Moon,
  RotateCcw,
  Sun,
  X,
} from 'lucide-react';
import { INITIAL_ENGINEERS, INITIAL_INCIDENTS, PLATFORMS } from './data/controlsData';
import {
  EngineerMember,
  IncidentScenario,
  PathwayMilestone,
  PlatformId,
  SkillLevel,
} from './types/controls';
import {
  computeEngineerProgress,
  computePlatformCoverage,
  generateManagerSuggestions,
} from './utils/suggestions';
import { OverviewView } from './components/OverviewView';
import { EngineerPathwayView } from './components/EngineerPathwayView';
import { SkillsMatrixView } from './components/SkillsMatrixView';
import { EscalationMatcherView } from './components/EscalationMatcherView';
import { PlaybookView } from './components/PlaybookView';

type ActiveView = 'overview' | 'pathways' | 'matrix' | 'escalations' | 'playbook';

const STORAGE_KEY = 'controlspath_workspace_v1';

interface PersistedWorkspace {
  engineers: EngineerMember[];
  incidents: IncidentScenario[];
}

function loadInitialState(): PersistedWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedWorkspace;
      if (
        Array.isArray(parsed.engineers) &&
        parsed.engineers.length > 0 &&
        Array.isArray(parsed.incidents)
      ) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors and fall back to seed data
  }
  return {
    engineers: INITIAL_ENGINEERS,
    incidents: INITIAL_INCIDENTS,
  };
}

const NAV_ITEMS: {
  id: ActiveView;
  label: string;
  breadcrumb: string;
  icon: typeof LayoutDashboard;
}[] = [
  {
    id: 'overview',
    label: 'Overview & Readiness',
    breadcrumb: 'Overview & Readiness',
    icon: LayoutDashboard,
  },
  {
    id: 'pathways',
    label: 'Engineer Pathways',
    breadcrumb: 'Engineer Pathways',
    icon: GitBranch,
  },
  {
    id: 'matrix',
    label: 'Skills Matrix',
    breadcrumb: 'Multi-Platform Skills Matrix',
    icon: Grid3X3,
  },
  {
    id: 'escalations',
    label: 'Escalation Dispatcher',
    breadcrumb: 'Escalation Dispatcher',
    icon: Activity,
  },
  {
    id: 'playbook',
    label: 'Program Playbook',
    breadcrumb: '30/60/90 Playbook & SOPs',
    icon: BookOpen,
  },
];

export default function App() {
  const [initial] = useState<PersistedWorkspace>(() => loadInitialState());
  const [engineers, setEngineers] = useState<EngineerMember[]>(initial.engineers);
  const [incidents, setIncidents] = useState<IncidentScenario[]>(initial.incidents);

  const [activeView, setActiveView] = useState<ActiveView>('overview');
  const [selectedEngineerId, setSelectedEngineerId] = useState<string>(
    initial.engineers[0]?.id ?? 'eng-marcus'
  );
  const [highlightedMilestoneId, setHighlightedMilestoneId] = useState<
    string | null
  >(null);
  const [focusedPlatformId, setFocusedPlatformId] = useState<PlatformId | null>(
    null
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ engineers, incidents })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [engineers, incidents]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const coverage = useMemo(
    () => computePlatformCoverage(engineers),
    [engineers]
  );

  const suggestions = useMemo(
    () => generateManagerSuggestions(engineers),
    [engineers]
  );

  const handleNavigateEngineer = (
    engineerId: string,
    milestoneId?: string
  ) => {
    setSelectedEngineerId(engineerId);
    setHighlightedMilestoneId(milestoneId ?? null);
    setActiveView('pathways');
    setMobileNavOpen(false);
  };

  const handleNavigateMatrix = (platformId?: PlatformId) => {
    setFocusedPlatformId(platformId ?? null);
    setActiveView('matrix');
    setMobileNavOpen(false);
  };

  const handleToggleMilestone = (engineerId: string, milestoneId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setEngineers((prev) =>
      prev.map((eng) => {
        if (eng.id !== engineerId) return eng;
        return {
          ...eng,
          milestones: eng.milestones.map((ms) => {
            if (ms.id !== milestoneId) return ms;
            const nextCompleted = !ms.completed;
            return {
              ...ms,
              completed: nextCompleted,
              verifiedBy: nextCompleted ? 'Team Manager' : undefined,
              completedDate: nextCompleted ? today : undefined,
            };
          }),
        };
      })
    );
  };

  const handleAddMilestone = (
    engineerId: string,
    milestone: Omit<PathwayMilestone, 'id' | 'completed'>
  ) => {
    const newItem: PathwayMilestone = {
      ...milestone,
      id: `ms-${Date.now()}`,
      completed: false,
    };
    setEngineers((prev) =>
      prev.map((eng) =>
        eng.id === engineerId
          ? { ...eng, milestones: [...eng.milestones, newItem] }
          : eng
      )
    );
  };

  const handleDeleteMilestone = (engineerId: string, milestoneId: string) => {
    setEngineers((prev) =>
      prev.map((eng) =>
        eng.id === engineerId
          ? {
              ...eng,
              milestones: eng.milestones.filter((m) => m.id !== milestoneId),
            }
          : eng
      )
    );
  };

  const handleToggleOnCall = (engineerId: string) => {
    setEngineers((prev) =>
      prev.map((eng) =>
        eng.id === engineerId ? { ...eng, onCallReady: !eng.onCallReady } : eng
      )
    );
  };

  const handleAddEngineer = (newMember: {
    name: string;
    role: string;
    location: string;
    shift: EngineerMember['shift'];
    primaryStack: string;
    targetCrossTrain: string;
  }) => {
    const id = `eng-${Date.now()}`;
    const created: EngineerMember = {
      id,
      name: newMember.name,
      role: newMember.role,
      location: newMember.location,
      shift: newMember.shift,
      tenureYears: 0.2,
      avatarUrl: '',
      primaryStack: newMember.primaryStack,
      targetCrossTrain: newMember.targetCrossTrain,
      activeTickets: 1,
      onCallReady: false,
      skills: {
        rockwell: 2,
        siemens: 1,
        beckhoff: 1,
        scada: 1,
        asrs: 1,
        robotics: 1,
        vcs: 2,
        triage: 2,
      },
      milestones: [
        {
          id: `${id}-m1`,
          stageId: 'foundation',
          title: 'Pass GuardLogix / LOTO safety verification & AssetCentre diff check',
          platformId: 'vcs',
          type: 'Lab Drill',
          estimatedHours: 3,
          completed: false,
          impactNote: 'Mandatory safety and PLC change-control onboarding gate.',
        },
        {
          id: `${id}-m2`,
          stageId: 'primary',
          title: `Complete ${newMember.primaryStack} fault diagnostics verification`,
          platformId: 'rockwell',
          type: 'Solo Sign-Off',
          estimatedHours: 5,
          completed: false,
          impactNote: 'Establishes independent primary stack support readiness.',
        },
        {
          id: `${id}-m3`,
          stageId: 'cross_train',
          title: `Shadow SME on ${newMember.targetCrossTrain} live site escalation`,
          platformId: 'siemens',
          type: 'Live Shadow',
          estimatedHours: 4,
          completed: false,
          impactNote: 'Builds multi-platform redundancy across shifts.',
        },
      ],
    };

    setEngineers((prev) => [...prev, created]);
    setSelectedEngineerId(id);
  };

  const handleUpdateSkill = (
    engineerId: string,
    platformId: PlatformId,
    level: SkillLevel
  ) => {
    setEngineers((prev) =>
      prev.map((eng) =>
        eng.id === engineerId
          ? {
              ...eng,
              skills: {
                ...eng.skills,
                [platformId]: level,
              },
            }
          : eng
      )
    );
  };

  const handleDispatchIncident = (
    incidentId: string,
    leadId: string,
    shadowId?: string
  ) => {
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              status: 'Dispatched',
              assignedLeadId: leadId,
              assignedShadowId: shadowId,
            }
          : inc
      )
    );
    setEngineers((prev) =>
      prev.map((eng) =>
        eng.id === leadId
          ? { ...eng, activeTickets: eng.activeTickets + 1 }
          : eng
      )
    );
  };

  const handleResolveIncident = (incidentId: string) => {
    const target = incidents.find((i) => i.id === incidentId);
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId ? { ...inc, status: 'Resolved' } : inc
      )
    );
    if (target?.assignedLeadId) {
      setEngineers((prev) =>
        prev.map((eng) =>
          eng.id === target.assignedLeadId
            ? { ...eng, activeTickets: Math.max(0, eng.activeTickets - 1) }
            : eng
        )
      );
    }
  };

  const handleCreateIncident = (newInc: {
    siteName: string;
    severity: IncidentScenario['severity'];
    summary: string;
    requiredPlatforms: PlatformId[];
  }) => {
    const ticketNum = 4840 + incidents.length;
    const created: IncidentScenario = {
      id: `inc-${Date.now()}`,
      siteName: newInc.siteName,
      ticketKey: `SUP-${ticketNum}`,
      severity: newInc.severity,
      summary: newInc.summary,
      requiredPlatforms: newInc.requiredPlatforms,
      estimatedHours: 2.5,
      status: 'Open',
    };
    setIncidents((prev) => [created, ...prev]);
  };

  const handleResetDemo = () => {
    setEngineers(INITIAL_ENGINEERS);
    setIncidents(INITIAL_INCIDENTS);
    setSelectedEngineerId(INITIAL_ENGINEERS[0].id);
    setHighlightedMilestoneId(null);
    setFocusedPlatformId(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleExportBrief = () => {
    const lines: string[] = [
      '# Controls Support Engineering Readiness & Cross-Training Brief',
      `Generated: ${new Date().toISOString().slice(0, 10)}`,
      '',
      '## 1. Platform Redundancy Summary (Independent L3+ vs. Target)',
      ...coverage.map(
        (c) =>
          `- ${c.name}: ${c.independentCount}/${c.targetCount} Independent (${c.status}) | Mean Depth: L${c.averageLevel}/4.0`
      ),
      '',
      '## 2. Team Cross-Training Pathway Progress',
      ...engineers.map((e) => {
        const p = computeEngineerProgress(e);
        return `- ${e.name} (${e.role}) — ${p.completed}/${p.total} milestones (${p.pct}%) | Independent on ${p.independentPlatforms}/${PLATFORMS.length} stacks | Active Tickets: ${e.activeTickets}`;
      }),
      '',
      '## 3. Top Manager Action Recommendations',
      ...suggestions.map(
        (s, i) => `${i + 1}. [${s.priority}] ${s.title} — ${s.rationale}`
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'controls-support-readiness-brief.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentNav =
    NAV_ITEMS.find((n) => n.id === activeView) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Left Workspace Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
              ControlsPath
            </span>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="Workspace navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveView(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Utilities */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <span>{darkMode ? 'Light Appearance' : 'Dark Appearance'}</span>
            {darkMode ? (
              <Sun className="w-3.5 h-3.5" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={handleResetDemo}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <span>Reset Demo Baseline</span>
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb Left, 1 Primary Action Right */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:text-slate-900"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">
                Controls Support Engineering
              </span>
              <span
                aria-hidden="true"
                className="text-slate-400 hidden sm:inline"
              >
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {currentNav.breadcrumb}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportBrief}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Readiness Brief</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1320px] w-full mx-auto">
          {activeView === 'overview' && (
            <OverviewView
              engineers={engineers}
              coverage={coverage}
              suggestions={suggestions}
              onNavigateEngineer={handleNavigateEngineer}
              onNavigateMatrix={handleNavigateMatrix}
              onNavigateEscalations={() => setActiveView('escalations')}
            />
          )}

          {activeView === 'pathways' && (
            <EngineerPathwayView
              engineers={engineers}
              selectedEngineerId={selectedEngineerId}
              highlightedMilestoneId={highlightedMilestoneId}
              onSelectEngineer={(id) => {
                setSelectedEngineerId(id);
                setHighlightedMilestoneId(null);
              }}
              onToggleMilestone={handleToggleMilestone}
              onAddMilestone={handleAddMilestone}
              onDeleteMilestone={handleDeleteMilestone}
              onToggleOnCall={handleToggleOnCall}
              onAddEngineer={handleAddEngineer}
            />
          )}

          {activeView === 'matrix' && (
            <SkillsMatrixView
              engineers={engineers}
              coverage={coverage}
              focusedPlatformId={focusedPlatformId}
              onUpdateSkill={handleUpdateSkill}
              onSelectEngineer={(id) => handleNavigateEngineer(id)}
            />
          )}

          {activeView === 'escalations' && (
            <EscalationMatcherView
              engineers={engineers}
              incidents={incidents}
              onDispatchIncident={handleDispatchIncident}
              onResolveIncident={handleResolveIncident}
              onCreateIncident={handleCreateIncident}
              onNavigateEngineer={(id) => handleNavigateEngineer(id)}
            />
          )}

          {activeView === 'playbook' && <PlaybookView />}
        </main>
      </div>
    </div>
  );
}
