export type PlatformId =
  | 'rockwell'
  | 'siemens'
  | 'beckhoff'
  | 'scada'
  | 'asrs'
  | 'robotics'
  | 'vcs'
  | 'triage';

export type SkillLevel = 0 | 1 | 2 | 3 | 4;

export type MilestoneType =
  | 'Lab Drill'
  | 'Live Shadow'
  | 'SOP Authoring'
  | 'Solo Sign-Off';

export type PathwayStageId =
  | 'foundation'
  | 'primary'
  | 'cross_train'
  | 'leadership';

export interface PlatformDefinition {
  id: PlatformId;
  name: string;
  shortName: string;
  category: 'PLC Platform' | 'Software & SCADA' | 'Automation Subsystem' | 'Operations & Process';
  targetIndependentCount: number;
  criticality: 'Critical' | 'High' | 'Standard';
  description: string;
}

export interface PathwayMilestone {
  id: string;
  stageId: PathwayStageId;
  title: string;
  platformId: PlatformId;
  type: MilestoneType;
  estimatedHours: number;
  completed: boolean;
  verifiedBy?: string;
  completedDate?: string;
  impactNote: string;
}

export interface EngineerMember {
  id: string;
  name: string;
  role: string;
  location: string;
  shift: 'First Shift (06:00–14:30)' | 'Second Shift (14:00–22:30)' | 'Global Escalation Rotation';
  tenureYears: number;
  avatarUrl: string;
  primaryStack: string;
  targetCrossTrain: string;
  activeTickets: number;
  onCallReady: boolean;
  skills: Record<PlatformId, SkillLevel>;
  milestones: PathwayMilestone[];
}

export interface IncidentScenario {
  id: string;
  siteName: string;
  ticketKey: string;
  severity: 'P1 Critical' | 'P2 High' | 'P3 Standard';
  summary: string;
  requiredPlatforms: PlatformId[];
  estimatedHours: number;
  status: 'Open' | 'Dispatched' | 'Resolved';
  assignedLeadId?: string;
  assignedShadowId?: string;
}

export interface ManagerSuggestion {
  id: string;
  category: 'Coverage Risk' | 'Cross-Training Pair' | 'Workload Balance' | 'Milestone Nudge';
  priority: 'High' | 'Medium' | 'Advisory';
  title: string;
  rationale: string;
  actionLabel: string;
  targetView: 'pathways' | 'matrix' | 'escalations';
  targetEngineerId?: string;
  targetPlatformId?: PlatformId;
  targetMilestoneId?: string;
}
