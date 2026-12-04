import { PLATFORMS } from '../data/controlsData';
import {
  EngineerMember,
  IncidentScenario,
  ManagerSuggestion,
  PlatformId,
} from '../types/controls';

export interface PlatformCoverageSummary {
  platformId: PlatformId;
  name: string;
  shortName: string;
  independentCount: number;
  targetCount: number;
  assistedCount: number;
  averageLevel: number;
  coveragePct: number;
  status: 'Nominal' | 'Watch' | 'Single-Point Risk';
}

export function computePlatformCoverage(
  engineers: EngineerMember[]
): PlatformCoverageSummary[] {
  return PLATFORMS.map((platform) => {
    const levels = engineers.map((e) => e.skills[platform.id] ?? 0);
    const independentCount = levels.filter((lvl) => lvl >= 3).length;
    const assistedCount = levels.filter((lvl) => lvl === 2).length;
    const avg =
      levels.length > 0
        ? levels.reduce<number>((acc, v) => acc + v, 0) / levels.length
        : 0;
    const coveragePct = Math.min(
      100,
      Math.round((independentCount / Math.max(1, platform.targetIndependentCount)) * 100)
    );

    let status: PlatformCoverageSummary['status'] = 'Nominal';
    if (independentCount <= 1) {
      status = 'Single-Point Risk';
    } else if (independentCount < platform.targetIndependentCount) {
      status = 'Watch';
    }

    return {
      platformId: platform.id,
      name: platform.name,
      shortName: platform.shortName,
      independentCount,
      targetCount: platform.targetIndependentCount,
      assistedCount,
      averageLevel: Number(avg.toFixed(1)),
      coveragePct,
      status,
    };
  });
}

export function computeEngineerProgress(engineer: EngineerMember) {
  const total = engineer.milestones.length;
  const completed = engineer.milestones.filter((m) => m.completed).length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const remainingHours = engineer.milestones
    .filter((m) => !m.completed)
    .reduce((sum, m) => sum + m.estimatedHours, 0);
  const skillValues = Object.values(engineer.skills);
  const independentPlatforms = skillValues.filter((lvl) => lvl >= 3).length;
  return {
    total,
    completed,
    pct,
    remainingHours,
    independentPlatforms,
  };
}

export function generateManagerSuggestions(
  engineers: EngineerMember[]
): ManagerSuggestion[] {
  const suggestions: ManagerSuggestion[] = [];
  const coverage = computePlatformCoverage(engineers);

  // 1. Detect Single-Point-of-Failure Risks or Under-Target Platforms
  const riskyPlatforms = [...coverage]
    .filter((c) => c.independentCount < c.targetCount)
    .sort((a, b) => a.independentCount - b.independentCount);

  for (const plat of riskyPlatforms.slice(0, 2)) {
    const candidates = engineers
      .filter((e) => e.skills[plat.platformId] < 3)
      .sort((a, b) => {
        const diff = b.skills[plat.platformId] - a.skills[plat.platformId];
        if (diff !== 0) return diff;
        return a.activeTickets - b.activeTickets;
      });

    const bestCandidate = candidates[0];
    const sme = engineers.find((e) => e.skills[plat.platformId] >= 3);
    const matchingMilestone = bestCandidate?.milestones.find(
      (m) => !m.completed && m.platformId === plat.platformId
    );

    if (bestCandidate) {
      suggestions.push({
        id: `sug-risk-${plat.platformId}`,
        category: plat.independentCount <= 1 ? 'Coverage Risk' : 'Cross-Training Pair',
        priority: plat.independentCount <= 1 ? 'High' : 'Medium',
        title:
          plat.independentCount <= 1
            ? `Eliminate single-point coverage risk on ${plat.name}`
            : `Close ${plat.shortName} redundancy gap (${plat.independentCount}/${plat.targetCount} Independent)`,
        rationale: sme
          ? `${sme.name} carries solo Independent coverage on ${plat.shortName}. Assigning ${bestCandidate.name} (currently Level ${bestCandidate.skills[plat.platformId]}, ${bestCandidate.activeTickets} active tickets) ${
              matchingMilestone
                ? `to "${matchingMilestone.title}"`
                : `for cross-training drills`
            } builds shift redundancy.`
          : `No engineer has reached Level 3+ on ${plat.name}. Prioritize ${bestCandidate.name} for structured lab certification.`,
        actionLabel: `Open ${bestCandidate.name.split(' ')[0]}'s Pathway`,
        targetView: 'pathways',
        targetEngineerId: bestCandidate.id,
        targetPlatformId: plat.platformId,
        targetMilestoneId: matchingMilestone?.id,
      });
    }
  }

  // 2. Detect Workload Imbalance
  const sortedByLoad = [...engineers].sort(
    (a, b) => b.activeTickets - a.activeTickets
  );
  const overloaded = sortedByLoad[0];
  const lightest = sortedByLoad[sortedByLoad.length - 1];
  if (
    overloaded &&
    lightest &&
    overloaded.id !== lightest.id &&
    overloaded.activeTickets - lightest.activeTickets >= 4
  ) {
    suggestions.push({
      id: `sug-load-${overloaded.id}`,
      category: 'Workload Balance',
      priority: overloaded.activeTickets >= 7 ? 'High' : 'Medium',
      title: `Rebalance ticket queue from ${overloaded.name} (${overloaded.activeTickets} active)`,
      rationale: `${overloaded.name} holds ${overloaded.activeTickets} open escalations while ${lightest.name} has ${lightest.activeTickets}. Routing P2/P3 tickets to ${lightest.name} frees ${overloaded.name} for peer mentoring and cross-training sign-offs.`,
      actionLabel: 'Simulate Escalation Routing',
      targetView: 'escalations',
      targetEngineerId: lightest.id,
    });
  }

  // 3. Milestone Acceleration Nudges (engineers 1-2 steps from completion)
  for (const eng of engineers) {
    const pending = eng.milestones.filter((m) => !m.completed);
    if (pending.length > 0 && pending.length <= 2) {
      suggestions.push({
        id: `sug-nudge-${eng.id}`,
        category: 'Milestone Nudge',
        priority: 'Advisory',
        title: `${eng.name} is ${pending.length} milestone${pending.length === 1 ? '' : 's'} away from full pathway completion`,
        rationale: `Completing "${pending[0].title}" (~${pending[0].estimatedHours}h) advances ${eng.targetCrossTrain} readiness and unlocks Stage 4 leadership sign-off.`,
        actionLabel: 'Review Checklist',
        targetView: 'pathways',
        targetEngineerId: eng.id,
        targetMilestoneId: pending[0].id,
      });
      break;
    }
  }

  // 4. On-Call Readiness Suggestion
  const notOnCall = engineers.filter((e) => !e.onCallReady);
  for (const eng of notOnCall) {
    const nextMilestone = eng.milestones.find((m) => !m.completed);
    suggestions.push({
      id: `sug-oncall-${eng.id}`,
      category: 'Milestone Nudge',
      priority: 'Medium',
      title: `Prepare ${eng.name} for Second Shift on-call certification`,
      rationale: `${eng.name} is already Level ${eng.skills.rockwell} on Rockwell PLC. Completing ${
        nextMilestone ? `"${nextMilestone.title}"` : 'remaining cross-training labs'
      } enables Second Shift escalation coverage.`,
      actionLabel: 'Inspect Pathway',
      targetView: 'pathways',
      targetEngineerId: eng.id,
      targetMilestoneId: nextMilestone?.id,
    });
    break;
  }

  return suggestions;
}

export interface DispatchRecommendation {
  lead: EngineerMember;
  leadScore: number;
  leadReason: string;
  shadow: EngineerMember | null;
  shadowReason: string;
}

export function matchEngineersForIncident(
  incident: IncidentScenario,
  engineers: EngineerMember[]
): DispatchRecommendation | null {
  if (engineers.length === 0) return null;

  const scoredLeads = engineers
    .map((eng) => {
      const skillSum = incident.requiredPlatforms.reduce(
        (sum, p) => sum + (eng.skills[p] ?? 0),
        0
      );
      const avgSkill = skillSum / Math.max(1, incident.requiredPlatforms.length);
      const minSkill = Math.min(
        ...incident.requiredPlatforms.map((p) => eng.skills[p] ?? 0)
      );
      // Higher skill, lower ticket load, and on-call readiness boost lead score
      const score =
        avgSkill * 22 +
        minSkill * 10 -
        eng.activeTickets * 4 +
        (eng.onCallReady ? 8 : 0);

      return { eng, score, avgSkill, minSkill };
    })
    .sort((a, b) => b.score - a.score);

  const bestLead = scoredLeads[0];
  if (!bestLead) return null;

  // Choose shadow partner who gains the MOST cross-training value from the required platforms
  // while having reasonable ticket capacity
  const shadowCandidates = engineers
    .filter((e) => e.id !== bestLead.eng.id)
    .map((eng) => {
      const growthOpportunities = incident.requiredPlatforms.filter(
        (p) => eng.skills[p] >= 1 && eng.skills[p] <= 2
      ).length;
      const hasMatchingMilestone = eng.milestones.some(
        (m) => !m.completed && incident.requiredPlatforms.includes(m.platformId)
      );
      const score =
        growthOpportunities * 25 +
        (hasMatchingMilestone ? 30 : 0) -
        eng.activeTickets * 4;
      return { eng, score, growthOpportunities, hasMatchingMilestone };
    })
    .sort((a, b) => b.score - a.score);

  const bestShadow = shadowCandidates[0] ?? null;

  const leadPlatformsSummary = incident.requiredPlatforms
    .map((p) => {
      const def = PLATFORMS.find((d) => d.id === p);
      return `${def?.shortName ?? p} L${bestLead.eng.skills[p]}`;
    })
    .join(' · ');

  const shadowGrowthPlatforms = bestShadow
    ? incident.requiredPlatforms
        .filter((p) => bestShadow.eng.skills[p] <= 2)
        .map((p) => PLATFORMS.find((d) => d.id === p)?.shortName ?? p)
    : [];

  return {
    lead: bestLead.eng,
    leadScore: Math.round(bestLead.score),
    leadReason: `${leadPlatformsSummary} · ${bestLead.eng.activeTickets} active tickets`,
    shadow: bestShadow ? bestShadow.eng : null,
    shadowReason: bestShadow
      ? shadowGrowthPlatforms.length > 0
        ? `Cross-trains on ${shadowGrowthPlatforms.join(' & ')} (${bestShadow.eng.activeTickets} active tickets)`
        : `Secondary backup (${bestShadow.eng.activeTickets} active tickets)`
      : 'No secondary shadow available',
  };
}
