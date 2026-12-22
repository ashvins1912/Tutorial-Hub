import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Compass,
  Eye,
  EyeOff,
  Lightbulb,
  ListChecks,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  analyzeProblemForSevenSteps,
  BRAIN_TRAINING_TECHNIQUES,
  BOTTLENECK_PATTERN_RULES,
  buildTechniqueRecord,
  CONSTRAINT_COMPLEXITY_TABLE,
  DECODE_MENTAL_MODEL,
  evaluateConstraintStep,
  evaluateDissectionStep,
  evaluatePatternStep,
  NOVICE_VS_SOLVER_HABITS,
  SEVEN_STEPS_META,
  STARTER_PROBLEMS,
  type BottleneckPatternId,
  type ConstraintTierId,
  type EngineMatchedResource,
  type GuidedStepQuestion,
  type LogicOptionChoice,
  type SavedTechniqueRecord,
  type StepCorrection,
  type StepEvaluationResult,
} from '../../../core/intelligence-engine/sevenStepCoach';
import { getSharedIntelligenceEngine } from '../../../core/intelligence-engine/topicConfidenceAudit';
import { useAccountState } from '../../../hooks/useAccountState';
import type { GlobalSearchAction } from '../../../utils/globalSearchEngine';

interface SevenStepThinkingCoachProps {
  /** Optional pre-seeded problem text when mounted inside Curriculum Workbench */
  initialPrompt?: string;
  /** Optional label identifying the active topic context */
  contextLabel?: string;
  /** Navigate to a recommended topic, algorithm, or playable mission */
  onOpenAction?: (action: GlobalSearchAction, title: string, nodeId: string) => void;
  /** Compact variant drops redundant top border padding when embedded inside a Playground card */
  embedded?: boolean;
}

const DIFF_TONES: Record<string, string> = {
  Easy: 'text-emerald-700 dark:text-emerald-400',
  Medium: 'text-amber-700 dark:text-amber-400',
  Hard: 'text-rose-700 dark:text-rose-400',
};

const STRUGGLE_PHASES = [
  { id: 'paper', label: '0–20m Paper', seconds: 20 * 60, note: 'Struggle actively on paper before peeking.' },
  { id: 'tag', label: '20–30m Tag Only', seconds: 10 * 60, note: 'Peek only at the pattern tag; keep coding locked.' },
  { id: 'intuition', label: '30–40m Intuition', seconds: 10 * 60, note: 'Read high-level intuition only — never the code.' },
] as const;

export function SevenStepThinkingCoach({
  initialPrompt,
  contextLabel,
  onOpenAction,
  embedded = false,
}: SevenStepThinkingCoachProps) {
  const defaultPrompt = initialPrompt?.trim() || STARTER_PROBLEMS[0].prompt;
  const [draftInput, setDraftInput] = useState(defaultPrompt);
  const [submittedPrompt, setSubmittedPrompt] = useState(defaultPrompt);
  const [activeStep, setActiveStep] = useState(1);
  const [blindMixMode, setBlindMixMode] = useState(false);

  // Per-problem working state & correlated option selections
  const [pickedReturnType, setPickedReturnType] = useState<string | null>(null);
  const [pickedClue, setPickedClue] = useState<string | null>(null);
  const [checkedEdgeIds, setCheckedEdgeIds] = useState<string[]>([]);
  const [learnerClueNote, setLearnerClueNote] = useState('');
  const [dissectEval, setDissectEval] = useState<StepEvaluationResult | null>(null);

  const [pickedTierId, setPickedTierId] = useState<ConstraintTierId | null>(null);
  const [pickedElimination, setPickedElimination] = useState<string | null>(null);
  const [constraintEval, setConstraintEval] = useState<StepEvaluationResult | null>(null);

  const [tinyTraceInput, setTinyTraceInput] = useState('');
  const [pickedMemory, setPickedMemory] = useState<string | null>(null);
  const [manualTraceNote, setManualTraceNote] = useState('');
  const [showTraceHint, setShowTraceHint] = useState(false);

  const [pickedBrute, setPickedBrute] = useState<string | null>(null);
  const [pickedBud, setPickedBud] = useState<string | null>(null);
  const [bruteNote, setBruteNote] = useState('');
  const [showBudAudit, setShowBudAudit] = useState(false);

  const [pickedPatternId, setPickedPatternId] = useState<BottleneckPatternId | null>(null);
  const [patternEval, setPatternEval] = useState<StepEvaluationResult | null>(null);

  const [pickedBreaker, setPickedBreaker] = useState<string | null>(null);
  const [checkedDryNormal, setCheckedDryNormal] = useState<number[]>([]);
  const [checkedDryTricky, setCheckedDryTricky] = useState<number[]>([]);

  const [showCodeBlueprint, setShowCodeBlueprint] = useState(false);
  const [pickedTwists, setPickedTwists] = useState<Record<number, string>>({});
  const [spaceChecked, setSpaceChecked] = useState(false);
  const [triggerDraft, setTriggerDraft] = useState('');
  const [unlockDraft, setUnlockDraft] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [corrections, setCorrections] = useState<StepCorrection[]>([]);
  const [refTab, setRefTab] = useState<'summary' | 'log' | 'decode'>('summary');

  // 20-10-10 Struggle timer state
  const [timerPhaseIdx, setTimerPhaseIdx] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(STRUGGLE_PHASES[0].seconds);

  const [triggerLog, setTriggerLog] = useAccountState<SavedTechniqueRecord[]>(
    'dsa-seven-step-trigger-log-v1',
    []
  );

  // Run the real 6-pass Intelligence Engine when submittedPrompt changes
  const analysis = useMemo(() => {
    const engine = getSharedIntelligenceEngine();
    return analyzeProblemForSevenSteps(submittedPrompt, engine);
  }, [submittedPrompt]);

  // Sync when parent CurriculumWorkbench switches active topic
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim() && initialPrompt.trim() !== submittedPrompt) {
      setDraftInput(initialPrompt.trim());
      setSubmittedPrompt(initialPrompt.trim());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  // Reset per-problem scratchpads cleanly when a new problem is analyzed
  useEffect(() => {
    setActiveStep(1);
    setPickedReturnType(null);
    setPickedClue(null);
    setCheckedEdgeIds([]);
    setLearnerClueNote('');
    setDissectEval(null);
    setPickedTierId(null);
    setPickedElimination(null);
    setConstraintEval(null);
    setTinyTraceInput(analysis.tinyExample.input);
    setPickedMemory(null);
    setManualTraceNote('');
    setShowTraceHint(false);
    setPickedBrute(null);
    setPickedBud(null);
    setBruteNote('');
    setShowBudAudit(false);
    setPickedPatternId(null);
    setPatternEval(null);
    setPickedBreaker(null);
    setCheckedDryNormal([]);
    setCheckedDryTricky([]);
    setShowCodeBlueprint(false);
    setPickedTwists({});
    setSpaceChecked(false);
    setTriggerDraft(analysis.decodeLens.triggerPhrase);
    setUnlockDraft('');
    setSavedNotice(null);
    setCorrections([]);
  }, [analysis.rawInput, analysis.tinyExample.input, analysis.decodeLens.triggerPhrase]);

  // Countdown tick for 20-10-10 Struggle Rule
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const recordCorrection = (res: StepEvaluationResult) => {
    if (!res.correction) return;
    setCorrections((prev) => {
      if (prev.some((c) => c.stepNumber === res.correction!.stepNumber)) {
        return prev.map((c) => (c.stepNumber === res.correction!.stepNumber ? res.correction! : c));
      }
      return [...prev, res.correction!];
    });
  };

  const handleAnalyzeSubmit = (promptText?: string) => {
    const target = (promptText ?? draftInput).trim();
    if (!target) return;
    if (promptText !== undefined) setDraftInput(target);
    setSubmittedPrompt(target);
  };

  const handleBlindMixPick = () => {
    const pool = STARTER_PROBLEMS.filter((p) => p.prompt !== submittedPrompt);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? STARTER_PROBLEMS[0];
    setBlindMixMode(true);
    handleAnalyzeSubmit(pick.prompt);
  };

  const toggleEdge = (edgeId: string) => {
    setCheckedEdgeIds((prev) =>
      prev.includes(edgeId) ? prev.filter((x) => x !== edgeId) : [...prev, edgeId]
    );
  };

  const handleSelectReturnType = (opt: LogicOptionChoice) => {
    setPickedReturnType(opt.id);
    setLearnerClueNote((prev) => {
      const trimmed = prev.trim();
      if (trimmed.length > 0 && !trimmed.startsWith('Output:') && !trimmed.startsWith('Clue:')) return prev;
      const existingClue = trimmed.includes('clue:')
        ? trimmed.slice(trimmed.indexOf('clue:') + 5).trim()
        : trimmed.startsWith('Clue:')
          ? trimmed.slice(5).trim()
          : '';
      return existingClue ? `Output: ${opt.label}; clue: ${existingClue}` : `Output: ${opt.label}`;
    });
  };

  const handleSelectClue = (opt: LogicOptionChoice) => {
    setPickedClue(opt.id);
    setLearnerClueNote((prev) => {
      const trimmed = prev.trim();
      if (trimmed.length > 0 && !trimmed.startsWith('Output:') && !trimmed.startsWith('Clue:')) return prev;
      const existingOutput = trimmed.startsWith('Output:')
        ? trimmed.slice(7).split('; clue:')[0].trim()
        : '';
      return existingOutput ? `Output: ${existingOutput}; clue: ${opt.label}` : `Clue: ${opt.label}`;
    });
  };

  const handleSelectMemory = (opt: LogicOptionChoice) => {
    setPickedMemory(opt.id);
    setManualTraceNote((prev) =>
      prev.trim().length > 0 && !prev.startsWith('Track:') ? prev : `Track: ${opt.label}`
    );
  };

  const handleSelectBrute = (opt: LogicOptionChoice) => {
    setPickedBrute(opt.id);
    setBruteNote((prev) => {
      const trimmed = prev.trim();
      if (trimmed.length > 0 && !trimmed.startsWith('Brute:') && !trimmed.startsWith('Waste:')) return prev;
      const existingWaste = trimmed.includes('| Waste:')
        ? trimmed.slice(trimmed.indexOf('| Waste:') + 8).trim()
        : trimmed.startsWith('Waste:')
          ? trimmed.slice(6).trim()
          : '';
      return existingWaste ? `Brute: ${opt.label} | Waste: ${existingWaste}` : `Brute: ${opt.label}`;
    });
  };

  const handleSelectBud = (opt: LogicOptionChoice) => {
    setPickedBud(opt.id);
    setBruteNote((prev) => {
      const trimmed = prev.trim();
      if (trimmed.length > 0 && !trimmed.startsWith('Brute:') && !trimmed.startsWith('Waste:')) return prev;
      const existingBrute = trimmed.startsWith('Brute:')
        ? trimmed.slice(6).split('| Waste:')[0].trim()
        : '';
      return existingBrute ? `Brute: ${existingBrute} | Waste: ${opt.label}` : `Waste: ${opt.label}`;
    });
  };

  const handleCheckDissection = () => {
    const res = evaluateDissectionStep(analysis, checkedEdgeIds, learnerClueNote);
    setDissectEval(res);
    recordCorrection(res);
  };

  const handlePickTier = (tierId: ConstraintTierId) => {
    setPickedTierId(tierId);
    const res = evaluateConstraintStep(analysis, tierId);
    setConstraintEval(res);
    recordCorrection(res);
  };

  const handlePickPattern = (patternId: BottleneckPatternId) => {
    setPickedPatternId(patternId);
    const res = evaluatePatternStep(analysis, patternId);
    setPatternEval(res);
    recordCorrection(res);
  };

  const handleSaveTechnique = () => {
    const rec = buildTechniqueRecord(
      analysis,
      corrections,
      unlockDraft,
      spaceChecked,
      triggerDraft
    );
    setTriggerLog((prev) =>
      [rec, ...prev.filter((r) => r.problemTitle !== rec.problemTitle || r.unlockSentence !== rec.unlockSentence)].slice(
        0,
        30
      )
    );
    setSavedNotice(`Saved "${rec.problemTitle}" to your 1-Line Trigger Log.`);
    setRefTab('log');
  };

  const handleOpenResource = (item: EngineMatchedResource) => {
    if (item.action && onOpenAction) {
      onOpenAction(item.action, item.title, item.id);
    }
  };

  const stepStatus = (num: number): 'passed' | 'corrected' | 'idle' => {
    if (num === 1 && dissectEval) return dissectEval.passed ? 'passed' : 'corrected';
    if (num === 2 && constraintEval) return constraintEval.passed ? 'passed' : 'corrected';
    if (num === 3 && (manualTraceNote.trim().length >= 8 || pickedMemory || showTraceHint)) return 'passed';
    if (num === 4 && (bruteNote.trim().length >= 8 || pickedBud || showBudAudit)) return 'passed';
    if (num === 5 && patternEval) return patternEval.passed ? 'passed' : 'corrected';
    if (
      num === 6 &&
      (pickedBreaker ||
        (checkedDryNormal.length === analysis.dryRunNormal.checkpoints.length &&
          checkedDryTricky.length === analysis.dryRunTricky.checkpoints.length))
    ) {
      return 'passed';
    }
    if (num === 7 && savedNotice) return 'passed';
    return 'idle';
  };

  const completedStepsCount = SEVEN_STEPS_META.filter((s) => stepStatus(s.num) === 'passed').length;
  const formatClock = (secs: number) =>
    `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

  const fullProblemPresets = STARTER_PROBLEMS.filter((p) => p.kind === 'problem');
  const topicDrillPresets = STARTER_PROBLEMS.filter((p) => p.kind === 'topic-drill');
  const activeTierSpec =
    CONSTRAINT_COMPLEXITY_TABLE.find((t) => t.id === analysis.expectedTierId) ?? CONSTRAINT_COMPLEXITY_TABLE[2];
  const activePatternSpec =
    BOTTLENECK_PATTERN_RULES.find((r) => r.id === analysis.expectedPatternId) ?? BOTTLENECK_PATTERN_RULES[0];

  return (
    <div className={embedded ? 'space-y-4 min-w-0' : 'space-y-5 min-w-0'}>
      {/* 1. Complete Problem Intake & Parsed Signals */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-semibold text-sky-700 dark:text-sky-400">
              <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>7-STEP &amp; D.E.C.O.D.E. LOGIC COACH</span>
              {contextLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-600 dark:text-slate-400">{contextLabel}</span>
                </>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-display font-bold text-slate-900 dark:text-slate-100">
              Paste Any Complete Problem — Build Logic Before Writing Code
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-[74ch] leading-relaxed">
              Paste a full problem statement with Examples &amp; Constraints (or enter a short drill like &ldquo;Hard Graphs&rdquo;). Each step asks correlated diagnostic questions with clickable options to train your reasoning — while keeping your notes editable.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleBlindMixPick}
              aria-pressed={blindMixMode}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                blindMixMode
                  ? 'border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:border-sky-500'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
              Blind Mix
            </button>
            <button
              type="button"
              onClick={() => {
                setBlindMixMode(false);
                handleAnalyzeSubmit(draftInput);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Parse &amp; Start 7 Steps
            </button>
          </div>
        </div>

        {/* Full-problem paste area */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="seven-step-problem-input"
              className="text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-400"
            >
              Complete Problem Text (Title, Description, Example Input/Output, Constraints)
            </label>
            <button
              type="button"
              onClick={() => setDraftInput('')}
              className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              Clear box
            </button>
          </div>
          <textarea
            id="seven-step-problem-input"
            rows={4}
            value={draftInput}
            onChange={(e) => setDraftInput(e.target.value)}
            placeholder={`Paste a complete problem statement here...\n\nExample:\n560. Subarray Sum Equals K\nGiven an array of integers nums and an integer k, return the total number of subarrays whose sum equals k.\nExample 1:\nInput: nums = [1, 1, 1], k = 2\nOutput: 2\nConstraints:\n1 <= nums.length <= 2 * 10^4\n-1000 <= nums[i] <= 1000`}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 px-3 py-2.5 text-xs sm:text-[13px] font-sans leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />

          {/* Organized Preset Picker */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-2 pt-0.5">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase mr-1">Full Problems:</span>
              {fullProblemPresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setBlindMixMode(false);
                    handleAnalyzeSubmit(preset.prompt);
                  }}
                  className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors ${
                    submittedPrompt === preset.prompt
                      ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200 font-semibold'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-sky-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase mr-1">Drills:</span>
              {topicDrillPresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setBlindMixMode(false);
                    handleAnalyzeSubmit(preset.prompt);
                  }}
                  className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors ${
                    submittedPrompt === preset.prompt
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 font-semibold'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-amber-400'
                  }`}
                >
                  {preset.label.replace(' (Topic Drill)', '')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Parsed Signals & Timer Bar */}
        <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
              <span className="font-bold text-slate-900 dark:text-slate-100 break-words">
                {blindMixMode && activeStep < 5 ? 'Blind Mix Active (Pattern Hidden)' : analysis.problemTitle}
              </span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${DIFF_TONES[analysis.difficulty]}`}>{analysis.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span>
                {analysis.engineMeta.activePasses}/6 passes · {analysis.engineMeta.reliabilityLabel} ·{' '}
                {analysis.engineMeta.latencyMs} ms
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-semibold text-sky-700 dark:text-sky-400">
                {completedStepsCount}/7 cleared
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
              <span className="tabular-nums font-bold text-slate-900 dark:text-slate-100">
                {formatClock(secondsLeft)}
              </span>
              <span className="text-slate-500">({STRUGGLE_PHASES[timerPhaseIdx].label})</span>
              <button
                type="button"
                onClick={() => setTimerRunning((v) => !v)}
                className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-sky-500 font-semibold"
              >
                {timerRunning ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = (timerPhaseIdx + 1) % STRUGGLE_PHASES.length;
                  setTimerPhaseIdx(next);
                  setSecondsLeft(STRUGGLE_PHASES[next].seconds);
                  setTimerRunning(false);
                }}
                className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-sky-500"
              >
                Phase
              </button>
            </div>
          </div>

          {/* Live extracted metadata strip from pasted problem text */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px] border-t border-slate-200/70 dark:border-slate-800 pt-2">
            <div className="min-w-0">
              <span className="font-mono text-[10px] font-bold text-slate-500 block">RETURN SHAPE</span>
              <span className="text-slate-800 dark:text-slate-200 font-medium break-words">
                {analysis.parsedDetails.expectedReturnType}
              </span>
            </div>
            <div className="min-w-0">
              <span className="font-mono text-[10px] font-bold text-slate-500 block">CONSTRAINT BOUND</span>
              <span className="text-slate-800 dark:text-slate-200 font-medium break-words">
                {analysis.detectedBoundText}
                {analysis.parsedDetails.hasNegativeBounds ? ' · Negatives!' : ''}
              </span>
            </div>
            <div className="min-w-0">
              <span className="font-mono text-[10px] font-bold text-slate-500 block">PARSED EXAMPLE</span>
              <span className="font-mono text-slate-700 dark:text-slate-300 truncate block">
                {analysis.parsedDetails.examples[0]
                  ? `${analysis.parsedDetails.examples[0].input} → ${analysis.parsedDetails.examples[0].output}`
                  : analysis.tinyExample.input}
              </span>
            </div>
            <div className="min-w-0">
              <span className="font-mono text-[10px] font-bold text-slate-500 block">DETECTED SIGNALS</span>
              <span className="text-slate-700 dark:text-slate-300 break-words">
                {blindMixMode && activeStep < 5
                  ? 'Hidden in Blind Mix'
                  : analysis.parsedDetails.detectedKeywords.length > 0
                    ? analysis.parsedDetails.detectedKeywords.slice(0, 5).join(', ')
                    : `${analysis.detectedClues.length} clue(s)`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 7-Step Progress Stepper */}
      <nav
        aria-label="7-step DSA mental loop"
        className={
          embedded
            ? 'grid grid-cols-2 sm:grid-cols-4 gap-1.5'
            : 'grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5'
        }
      >
        {SEVEN_STEPS_META.map((step) => {
          const isActive = activeStep === step.num;
          const st = stepStatus(step.num);
          return (
            <button
              key={step.num}
              type="button"
              onClick={() => setActiveStep(step.num)}
              aria-current={isActive ? 'step' : undefined}
              className={`text-left rounded-lg border px-2.5 py-2 transition-colors motion-reduce:transition-none min-w-0 ${
                isActive
                  ? 'border-sky-600 dark:border-sky-400 bg-sky-50 dark:bg-sky-950/50 text-sky-950 dark:text-sky-100'
                  : st === 'passed'
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/25 text-emerald-900 dark:text-emerald-200'
                    : st === 'corrected'
                      ? 'border-amber-300 dark:border-amber-700 bg-amber-50/60 dark:bg-amber-950/25 text-amber-900 dark:text-amber-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-sky-400'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-[10px] font-mono">
                <span className="font-bold">0{step.num}</span>
                {st === 'passed' ? (
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                ) : st === 'corrected' ? (
                  <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                ) : (
                  <span className="text-slate-400 truncate">{step.duration}</span>
                )}
              </div>
              <div className="text-xs font-semibold truncate mt-0.5">{step.short}</div>
            </button>
          );
        })}
      </nav>

      {/* 3. Active Step Workspace Card */}
      <section
        aria-live="polite"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-5 min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-[11px] font-mono font-semibold text-sky-700 dark:text-sky-400">
              STEP 0{activeStep} OF 07 · {SEVEN_STEPS_META[activeStep - 1].duration}
            </div>
            <h3 className="text-sm sm:text-base font-display font-bold text-slate-900 dark:text-slate-100">
              {SEVEN_STEPS_META[activeStep - 1].title}
            </h3>
          </div>
          <StepPager activeStep={activeStep} setActiveStep={setActiveStep} />
        </div>

        {/* STEP 1: DISSECT THE PROBLEM */}
        {activeStep === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-1">
                <div className="font-mono text-[10px] font-bold text-sky-700 dark:text-sky-400">
                  D.E.C.O.D.E. · D — DECONSTRUCTED STRUCTURE
                </div>
                <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                  {blindMixMode
                    ? 'Hidden in Blind Mix mode — use the two diagnostic questions below to uncover the structure yourself.'
                    : analysis.decodeLens.deconstructedStory}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-1">
                <div className="font-mono text-[10px] font-bold text-slate-600 dark:text-slate-400">
                  EXTRACTED INPUTS &amp; OUTPUTS
                </div>
                <p className="text-slate-700 dark:text-slate-300 break-words">
                  <strong className="text-slate-900 dark:text-slate-100">In:</strong>{' '}
                  {analysis.inputOutputSummary.inputs}
                </p>
                <p className="text-slate-700 dark:text-slate-300 break-words">
                  <strong className="text-slate-900 dark:text-slate-100">Out:</strong>{' '}
                  {analysis.inputOutputSummary.outputs}
                </p>
                {analysis.parsedDetails.rawConstraints.length > 0 && (
                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-1 break-words">
                    Constraints: {analysis.parsedDetails.rawConstraints.join(' · ')}
                  </p>
                )}
              </div>
            </div>

            {/* Correlated Diagnostic Questions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <GuidedOptionPrompt
                question={analysis.guidedPrompts.step1ReturnTypeQuestion}
                selectedId={pickedReturnType}
                onSelect={handleSelectReturnType}
              />
              <GuidedOptionPrompt
                question={analysis.guidedPrompts.step1ClueQuestion}
                selectedId={pickedClue}
                onSelect={handleSelectClue}
              />
            </div>

            {/* Edge Cases */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-400">
                3. Flag Edge Cases That Commonly Break First Drafts
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {analysis.edgeCases.map((edge) => {
                  const checked = checkedEdgeIds.includes(edge.id);
                  return (
                    <button
                      key={edge.id}
                      type="button"
                      onClick={() => toggleEdge(edge.id)}
                      aria-pressed={checked}
                      className={`text-left rounded-lg border p-2.5 text-xs transition-colors flex items-start gap-2 ${
                        checked
                          ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 hover:border-sky-400'
                      }`}
                    >
                      {checked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <span className="min-w-0">
                        <span className="block font-semibold text-slate-900 dark:text-slate-100">{edge.label}</span>
                        <span className="block text-[11px] text-slate-600 dark:text-slate-400">{edge.whyItBreaks}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Auto-drafted / editable note + Check */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label
                htmlFor="step1-dissect-note"
                className="text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-400 block"
              >
                Your 1-Line Dissection (auto-filled from options above — edit freely)
              </label>
              <input
                id="step1-dissect-note"
                type="text"
                value={learnerClueNote}
                onChange={(e) => setLearnerClueNote(e.target.value)}
                placeholder="Click options above or write: Return type + key hidden clue..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="button"
                onClick={handleCheckDissection}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-500"
              >
                Validate Step 1 Dissection
              </button>
            </div>

            {dissectEval && <EvaluationCallout result={dissectEval} />}
          </div>
        )}

        {/* STEP 2: CONSTRAINTS TO COMPLEXITY */}
        {activeStep === 2 && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Detected bound:{' '}
              <strong className="font-mono text-slate-900 dark:text-slate-100">{analysis.detectedBoundText}</strong>.
              Select the matching target complexity row first, then double-check which complexity gets eliminated immediately.
            </p>
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <th className="py-2 px-3 whitespace-nowrap">Input Size</th>
                    <th className="py-2 px-3 whitespace-nowrap">Target Time</th>
                    <th className="py-2 px-3">Likely Patterns</th>
                    <th className="py-2 px-3 text-right">Pick</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {CONSTRAINT_COMPLEXITY_TABLE.map((row) => {
                    const isPicked = pickedTierId === row.id;
                    const isExpected = row.id === analysis.expectedTierId;
                    const right = isPicked && isExpected;
                    const wrong = isPicked && !isExpected;
                    return (
                      <tr
                        key={row.id}
                        className={
                          right
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30'
                            : wrong
                              ? 'bg-amber-50/70 dark:bg-amber-950/30'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-950/40'
                        }
                      >
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {row.inputLabel}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                          {row.targetTime}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{row.likelyPatterns}</td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handlePickTier(row.id)}
                            aria-pressed={isPicked}
                            className={`px-2.5 py-1 rounded border text-[11px] font-semibold ${
                              right
                                ? 'border-emerald-500 bg-emerald-600 text-white'
                                : wrong
                                  ? 'border-amber-500 bg-amber-600 text-white'
                                  : 'border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-500'
                            }`}
                          >
                            {right ? 'Matched' : wrong ? 'Recheck' : 'Choose'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {constraintEval && (
              <EvaluationCallout
                result={constraintEval}
                extraNote={`Crossed off immediately: ${analysis.eliminatedApproaches.join(' · ')}`}
              />
            )}

            <GuidedOptionPrompt
              question={analysis.guidedPrompts.step2EliminationQuestion}
              selectedId={pickedElimination}
              onSelect={(opt) => setPickedElimination(opt.id)}
            />
          </div>
        )}

        {/* STEP 3: SOLVE SMALL EXAMPLE BY HAND */}
        {activeStep === 3 && (
          <div className="space-y-4">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-2 text-xs">
              <label
                htmlFor="step3-tiny-case"
                className="font-mono text-[10px] font-bold text-sky-700 dark:text-sky-400 block"
              >
                {analysis.parsedDetails.examples[0]
                  ? 'EXTRACTED EXAMPLE 1 FROM YOUR PROBLEM (EDITABLE)'
                  : 'SMALL TEST CASE (4–5 ELEMENTS — EDITABLE)'}
              </label>
              <input
                id="step3-tiny-case"
                type="text"
                value={tinyTraceInput}
                onChange={(e) => setTinyTraceInput(e.target.value)}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100"
              />
              <p className="text-slate-700 dark:text-slate-300 break-words">
                <strong>Goal:</strong> {analysis.tinyExample.goal}
              </p>
            </div>

            <GuidedOptionPrompt
              question={analysis.guidedPrompts.step3MemoryQuestion}
              selectedId={pickedMemory}
              onSelect={handleSelectMemory}
            />

            <div className="space-y-2">
              <label
                htmlFor="step3-manual-trace"
                className="text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-400 block"
              >
                Your Hand-Trace Sequence (auto-started from your choice above — expand with your own trace)
              </label>
              <textarea
                id="step3-manual-trace"
                rows={3}
                value={manualTraceNote}
                onChange={(e) => setManualTraceNote(e.target.value)}
                placeholder="Write out the step-by-step mental moves you made on the small input..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="button"
                onClick={() => setShowTraceHint((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500"
              >
                {showTraceHint ? <EyeOff className="w-3.5 h-3.5" aria-hidden="true" /> : <Eye className="w-3.5 h-3.5" aria-hidden="true" />}
                {showTraceHint ? 'Hide Brain-Trace Intuition' : 'Reveal Brain-Trace Intuition (No Code)'}
              </button>
            </div>

            {showTraceHint && (
              <div className="rounded-lg border border-sky-200 dark:border-sky-900/70 bg-sky-50/60 dark:bg-sky-950/30 p-3.5 space-y-1.5 text-xs">
                <div className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300">
                  GUIDED PAPER TRACE (INTUITION ONLY)
                </div>
                <ol className="list-decimal list-inside space-y-1 text-slate-800 dark:text-slate-200">
                  {analysis.tinyExample.manualTraceHint.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}

        {/* STEP 4: BRUTE FORCE & B.U.D. */}
        {activeStep === 4 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <GuidedOptionPrompt
                question={analysis.guidedPrompts.step4BruteForceQuestion}
                selectedId={pickedBrute}
                onSelect={handleSelectBrute}
              />
              <GuidedOptionPrompt
                question={analysis.guidedPrompts.step4BudQuestion}
                selectedId={pickedBud}
                onSelect={handleSelectBud}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="step4-brute-note"
                className="text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-400 block"
              >
                Brute Force + Wasted Work Note (auto-drafted from your picks — edit freely)
              </label>
              <textarea
                id="step4-brute-note"
                rows={2}
                value={bruteNote}
                onChange={(e) => setBruteNote(e.target.value)}
                placeholder="Click both diagnostic options above or write the brute force and repeated work..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="button"
                onClick={() => setShowBudAudit((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-600 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-500"
              >
                <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                {showBudAudit ? 'Hide Full B.U.D. & State Audit' : 'Reveal Full B.U.D. & State/Invariant'}
              </button>
            </div>

            {showBudAudit && (
              <div className="space-y-3 text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-1">
                  <div className="font-mono text-[10px] font-bold text-slate-600 dark:text-slate-400">
                    BASELINE BRUTE FORCE
                  </div>
                  <p className="text-slate-800 dark:text-slate-200">{analysis.bruteForceSummary}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/25 p-3">
                    <div className="font-mono text-[10px] font-bold text-amber-800 dark:text-amber-300">
                      B · BOTTLENECK
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 mt-1">{analysis.decodeLens.budAudit.bottleneck}</p>
                  </div>
                  <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/25 p-3">
                    <div className="font-mono text-[10px] font-bold text-amber-800 dark:text-amber-300">
                      U · UNNECESSARY WORK
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 mt-1">
                      {analysis.decodeLens.budAudit.unnecessaryWork}
                    </p>
                  </div>
                  <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/25 p-3">
                    <div className="font-mono text-[10px] font-bold text-amber-800 dark:text-amber-300">
                      D · DUPLICATED WORK
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 mt-1">
                      {analysis.decodeLens.budAudit.duplicatedWork}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-sky-200 dark:border-sky-900/60 bg-sky-50/50 dark:bg-sky-950/25 p-3">
                    <div className="font-mono text-[10px] font-bold text-sky-800 dark:text-sky-300">
                      D.E.C.O.D.E. · STATE TO TRACK
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 mt-1">{analysis.decodeLens.stateToTrack}</p>
                  </div>
                  <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/25 p-3">
                    <div className="font-mono text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
                      D.E.C.O.D.E. · INVARIANT ALWAYS TRUE
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 mt-1">{analysis.decodeLens.coreInvariant}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 5: MATCH BOTTLENECK TO PATTERN + LIVE INTELLIGENCE ENGINE */}
        {activeStep === 5 && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Match the wasted work you uncovered in Step 4 to the exact pattern family:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {BOTTLENECK_PATTERN_RULES.map((rule) => {
                const picked = pickedPatternId === rule.id;
                const right = picked && rule.id === analysis.expectedPatternId;
                const wrong = picked && rule.id !== analysis.expectedPatternId;
                return (
                  <button
                    key={rule.id}
                    type="button"
                    onClick={() => handlePickPattern(rule.id)}
                    aria-pressed={picked}
                    className={`text-left rounded-lg border p-3 transition-colors space-y-1 ${
                      right
                        ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/35'
                        : wrong
                          ? 'border-amber-500 bg-amber-50/80 dark:bg-amber-950/35'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 hover:border-sky-500'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {rule.bottleneckQuestion}
                    </div>
                    <div className="text-[11px] font-mono text-sky-700 dark:text-sky-400">
                      → {rule.patternName} ({rule.timeHint})
                    </div>
                  </button>
                );
              })}
            </div>

            {patternEval && <EvaluationCallout result={patternEval} />}

            {/* Live Multi-Pass Intelligence Engine Grounded Matches */}
            {analysis.engineRecommendations.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-400">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    Multi-Pass Intelligence Engine Linked Practice
                  </span>
                  <span>
                    {analysis.engineMeta.topPassSummary} · {analysis.engineMeta.reliabilityLabel}
                  </span>
                </div>
                <div
                  className={
                    embedded
                      ? 'grid grid-cols-1 sm:grid-cols-2 gap-2'
                      : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2'
                  }
                >
                  {analysis.engineRecommendations.map((rec) => {
                    const clickable = Boolean(rec.action && onOpenAction);
                    return (
                      <button
                        key={rec.id}
                        type="button"
                        disabled={!clickable}
                        onClick={() => handleOpenResource(rec)}
                        className="text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-2.5 space-y-1 hover:border-sky-500 disabled:hover:border-slate-200 disabled:cursor-default transition-colors min-w-0"
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-sky-700 dark:text-sky-400">
                          <span className="truncate font-semibold">{rec.relationLabel}</span>
                          <span className="tabular-nums shrink-0">{rec.confidencePct}%</span>
                        </div>
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 flex items-start justify-between gap-1">
                          <span>{rec.title}</span>
                          {clickable && (
                            <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{rec.subtitle}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 6: DRY RUN BEFORE TYPING */}
        {activeStep === 6 && (
          <div className="space-y-4">
            <GuidedOptionPrompt
              question={analysis.guidedPrompts.step6BreakerQuestion}
              selectedId={pickedBreaker}
              onSelect={(opt) => setPickedBreaker(opt.id)}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <DryRunChecklistCard
                title="1. Normal Example"
                input={analysis.dryRunNormal.input}
                checkpoints={analysis.dryRunNormal.checkpoints}
                checked={checkedDryNormal}
                onToggle={(idx) =>
                  setCheckedDryNormal((prev) =>
                    prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
                  )
                }
              />
              <DryRunChecklistCard
                title={`2. Breaker Case (${analysis.dryRunTricky.label})`}
                input={analysis.dryRunTricky.input}
                checkpoints={analysis.dryRunTricky.checkpoints}
                checked={checkedDryTricky}
                onToggle={(idx) =>
                  setCheckedDryTricky((prev) =>
                    prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
                  )
                }
              />
            </div>
          </div>
        )}

        {/* STEP 7: BLUEPRINT, WHAT-IF TWISTS & 1-LINE TRIGGER LOG */}
        {activeStep === 7 && (
          <div className="space-y-4">
            {/* Toggleable Pseudocode Blueprint (respects 20-10-10 rule) */}
            <div className="rounded-lg border border-sky-200 dark:border-sky-900/60 bg-sky-50/40 dark:bg-sky-950/20 p-3.5 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-sky-900 dark:text-sky-300">
                  <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{analysis.guidedPrompts.codeBlueprint.languageLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCodeBlueprint((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-sky-300 dark:border-sky-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-sky-800 dark:text-sky-300 hover:border-sky-500"
                >
                  {showCodeBlueprint ? <EyeOff className="w-3 h-3" aria-hidden="true" /> : <Eye className="w-3 h-3" aria-hidden="true" />}
                  {showCodeBlueprint ? 'Hide Skeleton' : 'Reveal Logic Skeleton (No Solution Code)'}
                </button>
              </div>
              {showCodeBlueprint && (
                <div className="space-y-2 pt-1">
                  <ol className="space-y-1 font-mono text-[11px] text-slate-800 dark:text-slate-200">
                    {analysis.guidedPrompts.codeBlueprint.steps.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ol>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-sky-200/70 dark:border-sky-900/50 text-[11px]">
                    <span className="text-slate-700 dark:text-slate-300">
                      <strong>Invariant:</strong> {analysis.guidedPrompts.codeBlueprint.invariantNote}
                    </span>
                    <span className="font-mono font-bold text-sky-800 dark:text-sky-300">
                      {analysis.guidedPrompts.codeBlueprint.complexitySummary}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Space complexity review */}
            <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={spaceChecked}
                onChange={(e) => setSpaceChecked(e.target.checked)}
                className="mt-0.5 rounded border-slate-400 text-sky-600 focus:ring-sky-500"
              />
              <span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 block">
                  Space Complexity &amp; Naming Review
                </span>
                <span className="text-slate-600 dark:text-slate-400">{analysis.spaceReviewPrompt}</span>
              </span>
            </label>

            {/* Interactive What-If Twist Quizzes */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-400">
                THE &ldquo;WHAT IF?&rdquo; TWIST — PICK THE PATTERN PIVOT
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {analysis.guidedPrompts.step7TwistQuizzes.map((quiz, idx) => (
                  <GuidedOptionPrompt
                    key={idx}
                    question={{
                      id: `twist-${idx}`,
                      stepNumber: 7,
                      prompt: quiz.question,
                      whyThisMatters: 'Mutating one constraint proves you understand why the pattern works.',
                      options: quiz.options,
                    }}
                    selectedId={pickedTwists[idx] ?? null}
                    onSelect={(opt) => setPickedTwists((prev) => ({ ...prev, [idx]: opt.id }))}
                  />
                ))}
              </div>
            </div>

            {/* 1-Line Trigger Log Entry with quick-fill suggestion chips */}
            <div className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 p-3.5 space-y-3">
              <div className="text-[11px] font-mono font-bold text-emerald-900 dark:text-emerald-300">
                SAVE TO YOUR 1-LINE TRIGGER LOG
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="step7-trigger-phrase"
                    className="text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-300 block"
                  >
                    1. The Trigger Phrase
                  </label>
                  <input
                    id="step7-trigger-phrase"
                    type="text"
                    value={triggerDraft}
                    onChange={(e) => setTriggerDraft(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                  />
                  <div className="flex flex-wrap gap-1">
                    {analysis.guidedPrompts.triggerSuggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setTriggerDraft(s)}
                        className="px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-900 bg-white dark:bg-slate-900 text-[10px] text-emerald-800 dark:text-emerald-300 hover:border-emerald-500"
                      >
                        Use: {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="step7-unlock-sentence"
                    className="text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-300 block"
                  >
                    2. The Unlock Sentence (1 line)
                  </label>
                  <input
                    id="step7-unlock-sentence"
                    type="text"
                    value={unlockDraft}
                    onChange={(e) => setUnlockDraft(e.target.value)}
                    placeholder={analysis.referenceInsight}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => setUnlockDraft(analysis.referenceInsight)}
                    className="px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-900 bg-white dark:bg-slate-900 text-[10px] text-emerald-800 dark:text-emerald-300 hover:border-emerald-500"
                  >
                    Use coach unlock sentence
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleSaveTechnique}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors"
                >
                  <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Save Technique to Trigger Log
                </button>
                {savedNotice && (
                  <span role="status" className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    {savedNotice}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Bottom step navigation for effortless flow on long mobile/desktop steps */}
        <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            {corrections.length > 0
              ? `${corrections.length} correction(s) captured so far`
              : 'Pick options or write notes at your own pace'}
          </span>
          <StepPager activeStep={activeStep} setActiveStep={setActiveStep} />
        </div>
      </section>

      {/* 4. Organized Reference Drawer: Live Logic Summary | Trigger Log | D.E.C.O.D.E. */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setRefTab('summary')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                refTab === 'summary'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" aria-hidden="true" />
              Logic Blueprint Summary
            </button>
            <button
              type="button"
              onClick={() => setRefTab('log')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                refTab === 'log'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Trigger Log ({triggerLog.length})
            </button>
            <button
              type="button"
              onClick={() => setRefTab('decode')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                refTab === 'decode'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              D.E.C.O.D.E. &amp; Habits
            </button>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            {STRUGGLE_PHASES[timerPhaseIdx].note}
          </span>
        </div>

        {refTab === 'summary' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            <SummaryTile
              label="1 · Dissect"
              value={learnerClueNote.trim() || `${analysis.parsedDetails.expectedReturnType}`}
              done={stepStatus(1) === 'passed'}
            />
            <SummaryTile
              label="2 · Complexity Ceiling"
              value={
                pickedTierId
                  ? `${activeTierSpec.inputLabel} → ${activeTierSpec.targetTime}`
                  : `Target pending (${analysis.detectedBoundText})`
              }
              done={stepStatus(2) === 'passed'}
            />
            <SummaryTile
              label="3 · Tracked State"
              value={manualTraceNote.trim() || (blindMixMode && activeStep < 5 ? 'Hidden in Blind Mix' : analysis.decodeLens.stateToTrack)}
              done={stepStatus(3) === 'passed'}
            />
            <SummaryTile
              label="4 · Brute → Pattern"
              value={
                blindMixMode && activeStep < 5
                  ? 'Locked until Step 5'
                  : `${activePatternSpec.patternName} (${activePatternSpec.timeHint})`
              }
              done={stepStatus(5) === 'passed'}
            />
          </div>
        ) : refTab === 'log' ? (
          triggerLog.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No saved entries yet. Walk through Steps 1–7 and save your first Trigger Phrase + Unlock Sentence to build your personal pattern reflex log.
            </p>
          ) : (
            <div className="space-y-2">
              {triggerLog.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                      <span className="font-bold text-slate-900 dark:text-slate-100">{entry.problemTitle}</span>
                      <span className={`font-semibold ${DIFF_TONES[entry.difficulty]}`}>{entry.difficulty}</span>
                      <span className="text-sky-700 dark:text-sky-400">{entry.constraintTierLabel}</span>
                      <span className="text-slate-500">· {entry.patternName}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      <strong className="text-slate-900 dark:text-slate-100">Trigger:</strong> {entry.triggerPhrase}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300">
                      <strong className="text-emerald-700 dark:text-emerald-400">Unlock:</strong> {entry.unlockSentence}
                    </p>
                    {entry.correctionsLearned.length > 0 && (
                      <p className="text-[11px] text-amber-800 dark:text-amber-300">
                        <strong>Corrections:</strong> {entry.correctionsLearned.join(' · ')}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${entry.problemTitle}`}
                    onClick={() => setTriggerLog((prev) => prev.filter((x) => x.id !== entry.id))}
                    className="p-1.5 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-4">
            <div
              className={
                embedded
                  ? 'grid grid-cols-1 sm:grid-cols-2 gap-2'
                  : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2'
              }
            >
              {DECODE_MENTAL_MODEL.map((f, i) => (
                <div
                  key={`${f.letter}-${i}`}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-1 text-xs"
                >
                  <div className="font-mono text-xs font-black text-sky-700 dark:text-sky-400">
                    {f.letter} · {f.title}
                  </div>
                  <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">{f.summary}</p>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    <th className="py-2 px-3">Stage</th>
                    <th className="py-2 px-3">Novice Habit</th>
                    <th className="py-2 px-3 text-emerald-700 dark:text-emerald-400">Problem Solver Habit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {NOVICE_VS_SOLVER_HABITS.map((row) => (
                    <tr key={row.stage}>
                      <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">{row.stage}</td>
                      <td className="py-2 px-3 text-slate-600 dark:text-slate-400">{row.noviceHabit}</td>
                      <td className="py-2 px-3 text-slate-900 dark:text-slate-100 font-medium">{row.solverHabit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {BRAIN_TRAINING_TECHNIQUES.map((t) => (
                <div
                  key={t.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 text-xs space-y-1"
                >
                  <div className="font-semibold text-slate-900 dark:text-slate-100">{t.title}</div>
                  <div className="font-mono text-[10px] font-semibold text-sky-700 dark:text-sky-400">{t.rule}</div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">{t.howToApply}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function StepPager({
  activeStep,
  setActiveStep,
}: {
  activeStep: number;
  setActiveStep: (fn: (s: number) => number) => void;
}) {
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        disabled={activeStep <= 1}
        onClick={() => setActiveStep((s) => Math.max(1, s - 1))}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-sky-500"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        Prev
      </button>
      <button
        type="button"
        disabled={activeStep >= 7}
        onClick={() => setActiveStep((s) => Math.min(7, s + 1))}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-600 text-white text-xs font-semibold disabled:opacity-40 hover:bg-slate-800 dark:hover:bg-sky-500"
      >
        Next Step
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function GuidedOptionPrompt({
  question,
  selectedId,
  onSelect,
}: {
  question: GuidedStepQuestion;
  selectedId: string | null;
  onSelect: (option: LogicOptionChoice) => void;
}) {
  const picked = question.options.find((o) => o.id === selectedId) ?? null;
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-3 space-y-2.5 min-w-0">
      <div className="space-y-0.5">
        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
          {question.prompt}
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">{question.whyThisMatters}</p>
      </div>
      <div className="space-y-1.5">
        {question.options.map((opt) => {
          const active = opt.id === selectedId;
          const ok = active && opt.isRecommended;
          const retry = active && !opt.isRecommended;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelect(opt)}
              aria-pressed={active}
              className={`w-full text-left rounded-md border px-2.5 py-2 text-xs transition-colors flex items-start gap-2 ${
                ok
                  ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100'
                  : retry
                    ? 'border-amber-500 bg-amber-50/80 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-sky-400'
              }`}
            >
              {ok ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              ) : retry ? (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <span className="min-w-0">
                <span className="block font-medium leading-snug">{opt.label}</span>
                <span className="block text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{opt.hint}</span>
              </span>
            </button>
          );
        })}
      </div>
      {picked && (
        <div
          className={`rounded-md border px-2.5 py-2 text-[11px] leading-relaxed ${
            picked.isRecommended
              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
              : 'border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
          }`}
        >
          {picked.feedback}
        </div>
      )}
    </div>
  );
}

function SummaryTile({ label, value, done }: { label: string; value: string; done: boolean }) {
  return (
    <div
      className={`rounded-lg border p-3 space-y-1 min-w-0 ${
        done
          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20'
          : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40'
      }`}
    >
      <div className="flex items-center justify-between gap-1 font-mono text-[10px] font-bold text-slate-600 dark:text-slate-400">
        <span>{label}</span>
        {done && <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />}
      </div>
      <p className="text-slate-800 dark:text-slate-200 leading-snug break-words">{value}</p>
    </div>
  );
}

function EvaluationCallout({
  result,
  extraNote,
}: {
  result: StepEvaluationResult;
  extraNote?: string;
}) {
  return (
    <div
      className={`rounded-lg border p-3 text-xs space-y-1 ${
        result.passed
          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30'
          : 'border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30'
      }`}
    >
      <div className="flex items-center gap-1.5 font-semibold">
        {result.passed ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
        ) : (
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
        )}
        <span className="text-slate-900 dark:text-slate-100">{result.headline}</span>
      </div>
      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{result.feedback}</p>
      {extraNote && (
        <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400 pt-0.5">{extraNote}</p>
      )}
    </div>
  );
}

function DryRunChecklistCard({
  title,
  input,
  checkpoints,
  checked,
  onToggle,
}: {
  title: string;
  input: string;
  checkpoints: string[];
  checked: number[];
  onToggle: (idx: number) => void;
}) {
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-2.5 text-xs">
      <div>
        <div className="font-mono text-[10px] font-bold text-sky-700 dark:text-sky-400">{title}</div>
        <div className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 mt-0.5 break-words">
          {input}
        </div>
      </div>
      <div className="space-y-1.5">
        {checkpoints.map((cp, idx) => {
          const done = checked.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onToggle(idx)}
              aria-pressed={done}
              className={`w-full text-left flex items-start gap-2 rounded-md border p-2 transition-colors ${
                done
                  ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-400'
              }`}
            >
              {done ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <span className="text-slate-700 dark:text-slate-300 leading-relaxed">{cp}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
