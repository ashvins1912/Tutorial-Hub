import type { CurriculumTopic } from '../../features/topics/types';
import { getDeepTopicBlueprint } from '../../features/topics/data/deepTopicBlueprints';
import { getTopicExpertiseGuide } from '../../features/topics/data/topicExpertisePlaybooks';
import { generateVisualizerFrames } from '../../features/visualizer/engine/stepGenerator';
import type { TopicVisualizerQuizStats } from '../../features/visualizer/engine/stepQuiz';
import { getTopicPuzzleLinks } from '../../features/dsa-games/data/topicPuzzleLinks';
import { getAppIntelligenceEngine } from './appCorpusAdapter';
import type { GenericIntelligenceEngine } from './GenericIntelligenceEngine';
import type { GlobalSearchAction } from '../../utils/globalSearchEngine';
import type { RankedKnowledgeResult } from './types';

export interface ContentAuditDimension {
  key: 'explanation' | 'code' | 'animation' | 'practice' | 'puzzles';
  label: string;
  score: number; // 0-100
  detail: string;
}

export interface AuditedTopicContentScore {
  overall: number; // 0-100
  grade: 'Complete' | 'Strong' | 'Partial' | 'Needs Depth';
  dimensions: ContentAuditDimension[];
}

export interface LearnerConfidenceInput {
  isMastered: boolean;
  checkpointsChecked: number;
  checkpointsTotal: number;
  visualizerQuiz?: TopicVisualizerQuizStats;
  selfRatingAvg?: number; // 0..5 from MasteryReviewPanel
}

export type LearnerConfidenceBand =
  | 'Unstarted'
  | 'Needs Practice'
  | 'Developing'
  | 'Confident'
  | 'Verified Mastery';

export interface LearnerConfidenceScore {
  score: number; // 0-100
  hasEvidence: boolean;
  band: LearnerConfidenceBand;
  evidenceSummary: string;
  weakestSignal: string;
  nextAction: string;
  nextActionKind: 'visualizer-quiz' | 'playbook' | 'puzzle' | 'self-rate' | 'expert-ladder';
}

export interface TopicRecommendationItem {
  id: string;
  title: string;
  subtitle: string;
  domain: string;
  relationLabel: string;
  agreementScore: number;
  action: GlobalSearchAction;
}

/**
 * Computes an objective, deterministic content-completeness audit score for a
 * CurriculumTopic based solely on verified on-disk content artifacts.
 */
export function auditTopicContentScore(topic: CurriculumTopic): AuditedTopicContentScore {
  const blueprint = getDeepTopicBlueprint(topic);
  const guide = getTopicExpertiseGuide(topic);
  const frames = generateVisualizerFrames(topic);
  const puzzleBundle = getTopicPuzzleLinks(topic);

  // 1. Explanation & Intuition (analogy + mental model + whenToUse + traps)
  const explPoints =
    (blueprint.eli5Analogy.trim().length >= 40 ? 25 : 10) +
    (topic.mentalModelSteps.length >= 3 ? 25 : Math.round((topic.mentalModelSteps.length / 3) * 25)) +
    (blueprint.whenToUse.length >= 2 && blueprint.whenNotToUse.length >= 2 ? 25 : 10) +
    (guide.trapsAndFixes.length >= 3 ? 25 : Math.round((guide.trapsAndFixes.length / 3) * 25));

  // 2. Multi-tier Multi-language Code (brute/better/optimal × python/java/js)
  const tiers = ['brute', 'better', 'optimal'] as const;
  const langs = ['python', 'java', 'javascript'] as const;
  let codeCells = 0;
  for (const t of tiers) {
    for (const l of langs) {
      if ((topic.solutions[t]?.code[l]?.length ?? 0) > 0) codeCells++;
    }
  }
  const codeScore = Math.round((codeCells / 9) * 100);

  // 3. Animation & Visualizer Depth (>= 6 frames = 100)
  const animScore = Math.min(100, Math.round((frames.length / 6) * 100));

  // 4. Interactive Practice (logic blocks + 5-problem ladder + blank-page drill)
  const practiceScore =
    (topic.logicBlocks.length >= 4 ? 40 : Math.round((topic.logicBlocks.length / 4) * 40)) +
    (topic.problemLadder.length >= 5 ? 35 : Math.round((topic.problemLadder.length / 5) * 35)) +
    (blueprint.blankPageDrill.adversarialCases.length >= 2 ? 25 : 10);

  // 5. Linked Playable Puzzles & Quiz
  const puzzleScore = Math.min(
    100,
    Math.round((Math.min(puzzleBundle.missions.length, 3) / 3) * 80) +
      (puzzleBundle.quizTarget ? 20 : 0)
  );

  const dimensions: ContentAuditDimension[] = [
    {
      key: 'explanation',
      label: 'Explanation & Intuition',
      score: explPoints,
      detail: `${topic.mentalModelSteps.length} steps · ${guide.trapsAndFixes.length} traps`,
    },
    {
      key: 'code',
      label: 'Brute → Optimal Code',
      score: codeScore,
      detail: `${codeCells}/9 tier×lang cells`,
    },
    {
      key: 'animation',
      label: 'Step Animation',
      score: animScore,
      detail: `${frames.length} trace frames`,
    },
    {
      key: 'practice',
      label: 'Interactive Drills',
      score: practiceScore,
      detail: `${topic.logicBlocks.length} blocks · ${topic.problemLadder.length} ladder`,
    },
    {
      key: 'puzzles',
      label: 'Linked Puzzles & Quiz',
      score: puzzleScore,
      detail: `${puzzleBundle.missions.length} Arcade missions`,
    },
  ];

  const overall = Math.round(
    dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length
  );
  const grade: AuditedTopicContentScore['grade'] =
    overall >= 92 ? 'Complete' : overall >= 78 ? 'Strong' : overall >= 55 ? 'Partial' : 'Needs Depth';

  return { overall, grade, dimensions };
}

/**
 * Computes a truthful, evidence-backed Learner Confidence Score (0-100) from
 * real tracked practice signals without fabricating progress when unstarted.
 */
export function computeLearnerConfidence(
  input: LearnerConfidenceInput
): LearnerConfidenceScore {
  const vizAttempts = input.visualizerQuiz?.attempts ?? 0;
  const vizAccuracy =
    vizAttempts > 0 ? Math.min(1, (input.visualizerQuiz?.correct ?? 0) / vizAttempts) : 0;
  const vizStrength = vizAttempts > 0 ? Math.round(vizAccuracy * 100 * Math.min(1, vizAttempts / 3)) : 0;

  const checkpointRatio =
    input.checkpointsTotal > 0 ? input.checkpointsChecked / input.checkpointsTotal : 0;
  const checkpointPct = Math.round(checkpointRatio * 100);

  const selfPct =
    typeof input.selfRatingAvg === 'number' && input.selfRatingAvg > 0
      ? Math.round((input.selfRatingAvg / 5) * 100)
      : 0;

  const hasEvidence =
    input.isMastered ||
    input.checkpointsChecked > 0 ||
    vizAttempts > 0 ||
    selfPct > 0;

  if (!hasEvidence) {
    return {
      score: 0,
      hasEvidence: false,
      band: 'Unstarted',
      evidenceSummary: 'No practice signals recorded yet for this topic.',
      weakestSignal: 'Step prediction check',
      nextAction: 'Turn on "Predict Next Step" in the Step Visualizer to build your first confidence score.',
      nextActionKind: 'visualizer-quiz',
    };
  }

  // Weighted formula: real active checks weigh more than manual flags
  const rawScore =
    vizStrength * 0.35 +
    checkpointPct * 0.3 +
    selfPct * 0.2 +
    (input.isMastered ? 15 : 0);

  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  const band: LearnerConfidenceBand =
    score >= 85
      ? 'Verified Mastery'
      : score >= 70
        ? 'Confident'
        : score >= 45
          ? 'Developing'
          : 'Needs Practice';

  const signals: Array<{
    name: string;
    pct: number;
    action: string;
    kind: LearnerConfidenceScore['nextActionKind'];
  }> = [
    {
      name: 'Step prediction accuracy',
      pct: vizStrength,
      action:
        vizAttempts === 0
          ? 'Use "Predict Next Step" inside the visualizer (3+ checks verify mental model).'
          : `Lift visualizer prediction accuracy above 80% (currently ${Math.round(vizAccuracy * 100)}% over ${vizAttempts} check${vizAttempts === 1 ? '' : 's'}).`,
      kind: 'visualizer-quiz',
    },
    {
      name: 'Expert playbook checkpoints',
      pct: checkpointPct,
      action: `Verify remaining ${Math.max(0, input.checkpointsTotal - input.checkpointsChecked)} Expert Playbook checkpoint(s) in Tab 04.`,
      kind: 'playbook',
    },
    {
      name: 'Self-audit reflection',
      pct: selfPct,
      action: 'Record your 5-dimension readiness rating and edge-case notes in Tab 04.',
      kind: 'self-rate',
    },
  ];

  signals.sort((a, b) => a.pct - b.pct);
  const weakest = signals[0];

  const evidenceParts: string[] = [];
  if (vizAttempts > 0) {
    evidenceParts.push(`Visualizer ${input.visualizerQuiz?.correct}/${vizAttempts}`);
  }
  evidenceParts.push(`Checkpoints ${input.checkpointsChecked}/${input.checkpointsTotal}`);
  if (selfPct > 0 && input.selfRatingAvg) {
    evidenceParts.push(`Self-audit ${input.selfRatingAvg.toFixed(1)}/5`);
  }
  if (input.isMastered) evidenceParts.push('Marked mastered');

  return {
    score,
    hasEvidence: true,
    band,
    evidenceSummary: evidenceParts.join(' · '),
    weakestSignal: weakest.name,
    nextAction:
      band === 'Verified Mastery'
        ? 'Challenge yourself with an unseen hard puzzle or interview twist in Games Arcade.'
        : weakest.action,
    nextActionKind: band === 'Verified Mastery' ? 'puzzle' : weakest.kind,
  };
}

/**
 * Returns the single shared lazily initialized Multi-Pass Intelligence Engine so
 * every DSA, Algorithm, Code, and Studio view shares one warm index.
 */
export function getSharedIntelligenceEngine(): GenericIntelligenceEngine<GlobalSearchAction> {
  return getAppIntelligenceEngine();
}

/**
 * Queries the unified Multi-Pass Intelligence Engine for the top grounded
 * related concepts, blueprints, code tiers, and playable games tied to a CurriculumTopic.
 */
export function getIntelligenceTopicRecommendations(
  topic: CurriculumTopic,
  limit = 6
): { items: TopicRecommendationItem[]; confidenceLabel: string; latencyMs: number } {
  const engine = getSharedIntelligenceEngine();
  const seedId = `curriculum:${topic.id}`;
  const query = `${topic.title} ${topic.keywords.slice(0, 4).join(' ')}`;
  const res = engine.query(query, {
    limit: limit + 4,
    seedNodeIds: [seedId],
  });

  const filtered = res.results
    .filter((r: RankedKnowledgeResult<GlobalSearchAction>) => r.node.id !== seedId)
    .slice(0, limit);

  const items: TopicRecommendationItem[] = filtered.map((r) => {
    const id = r.node.id;
    const relationLabel = id.startsWith('game-')
      ? 'Practice Game'
      : id.startsWith('concept:')
        ? 'Blueprint'
        : id.startsWith('algo:')
          ? 'Algorithm Guide'
          : id.startsWith('code:')
            ? 'Code Tier'
            : id.startsWith('pattern28:')
              ? 'Pattern'
              : r.breakdown.hopDistance === 1
                ? 'Direct Link'
                : r.breakdown.hopDistance === 2
                  ? '2-Hop Bridge'
                  : 'Related';
    return {
      id,
      title: r.node.title,
      subtitle: r.node.subtitle || r.node.sourceLabel,
      domain: r.node.domain,
      relationLabel,
      agreementScore: Math.round(r.breakdown.confidencePct),
      action: r.node.action,
    };
  });

  return {
    items,
    confidenceLabel: res.synthesis.reliabilityLabel,
    latencyMs: Math.round(res.totalDurationMs),
  };
}
