import type { VisualizerFrame } from '../../topics/types';

export interface StepPredictionOption {
  id: string;
  label: string;
  isCorrect: boolean;
  rationale: string;
}

export interface StepPredictionQuestion {
  fromStep: number;
  toStep: number;
  prompt: string;
  options: StepPredictionOption[];
}

export interface TopicVisualizerQuizStats {
  attempts: number;
  correct: number;
  bestStreak: number;
  currentStreak: number;
  lastUpdated: string;
}

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = Math.abs(seed * 2654435761 + 1013904223) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Builds a deterministic, concept-checking "Predict Next Step" question for
 * advancing from frames[currentIdx] -> frames[currentIdx + 1].
 * Pure helper decoupled from React so it can be unit-tested cleanly.
 */
export function buildStepPredictionQuestion(
  frames: VisualizerFrame[],
  currentIdx: number
): StepPredictionQuestion | null {
  if (frames.length < 2 || currentIdx < 0 || currentIdx >= frames.length - 1) {
    return null;
  }

  const nextFrame = frames[currentIdx + 1];
  const correctLabel = nextFrame.title;
  const seen = new Set<string>([correctLabel]);

  const distractors: StepPredictionOption[] = [];

  // Pull realistic competing state transitions from other frames first
  const candidates = frames
    .map((f, idx) => ({ frame: f, idx }))
    .filter(({ idx }) => idx !== currentIdx + 1 && idx !== currentIdx);

  for (const { frame } of deterministicShuffle(candidates, currentIdx * 31 + frames.length)) {
    if (distractors.length >= 2) break;
    if (seen.has(frame.title)) continue;
    seen.add(frame.title);
    distractors.push({
      id: `dist-${frame.step}`,
      label: frame.title,
      isCorrect: false,
      rationale: `That occurs at Step ${frame.step + 1}, not right after Step ${currentIdx + 1}. Notice the active invariant: ${nextFrame.invariantNote}`,
    });
  }

  // Fallback generic conceptual distractor if a short animation needs one more option
  const fallbacks = [
    'Terminate early and return empty result',
    'Reset all pointers back to index 0',
    'Sort the entire input array before continuing',
  ];
  for (let i = 0; distractors.length < 3 && i < fallbacks.length; i++) {
    const label = fallbacks[(i + currentIdx) % fallbacks.length];
    if (!seen.has(label)) {
      seen.add(label);
      distractors.push({
        id: `fb-${i}`,
        label,
        isCorrect: false,
        rationale: `Incorrect transition — the algorithm preserves its invariant instead: ${nextFrame.invariantNote}`,
      });
    }
  }

  const rawOptions: StepPredictionOption[] = [
    {
      id: `correct-${nextFrame.step}`,
      label: correctLabel,
      isCorrect: true,
      rationale: `${nextFrame.explanation} Invariant: ${nextFrame.invariantNote}`,
    },
    ...distractors.slice(0, 3),
  ];

  return {
    fromStep: currentIdx,
    toStep: currentIdx + 1,
    prompt: `After Step ${currentIdx + 1}, what happens next to preserve the algorithm's invariant?`,
    options: deterministicShuffle(rawOptions, currentIdx * 17 + nextFrame.activeLine),
  };
}
