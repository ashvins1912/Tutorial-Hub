import { useMemo, useState } from 'react';
import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  GripVertical,
  HelpCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { DsaGameChallenge, PipelineBlock, PipelineSlotId } from '../types';
import { gameSfx } from '../engine/soundEffects';

const PIPELINE_SLOTS: Array<{
  id: PipelineSlotId;
  order: number;
  title: string;
  hint: string;
}> = [
  { id: 'init', order: 1, title: 'Initialize State', hint: 'Allocate data structure or starting pointers' },
  { id: 'loop', order: 2, title: 'Loop / Guard', hint: 'Choose traversal direction & stop condition' },
  { id: 'transition', order: 3, title: 'Core Transition', hint: 'Apply optimal update rule every iteration' },
  { id: 'return', order: 4, title: 'Return Result', hint: 'Handle fallback or final invariant check' },
];

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  let seed = 1315423911;
  for (let i = 0; i < seedStr.length; i++) {
    seed ^= (seed << 5) + seedStr.charCodeAt(i) + (seed >> 2);
  }
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822507);
    const j = Math.abs(seed) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function DraggablePipelineBlock({
  block,
  isSelected,
  isRejected,
  onSelect,
}: {
  block: PipelineBlock;
  isSelected: boolean;
  isRejected: boolean;
  onSelect: (b: PipelineBlock) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: block.id,
  });

  const style = transform
    ? { transform: CSS.Translate.toString(transform), zIndex: isDragging ? 40 : undefined }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onSelect(block)}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(block);
        }
      }}
      className={`group flex min-h-[68px] cursor-grab select-none items-start gap-2.5 rounded-xl border p-3 text-left transition-colors active:cursor-grabbing ${
        isDragging
          ? 'border-indigo-500 bg-indigo-50 shadow-lg dark:border-indigo-400 dark:bg-indigo-950/60'
          : isSelected
            ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/30 dark:border-indigo-400 dark:bg-indigo-950/40'
            : isRejected
              ? 'border-rose-300 bg-rose-50/70 dark:border-rose-800 dark:bg-rose-950/30'
              : 'border-slate-200 bg-white hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-500'
      }`}
    >
      <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 group-hover:text-indigo-600 dark:text-slate-500" aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="text-xs font-bold text-slate-900 dark:text-slate-100">{block.label}</div>
        <code className="block overflow-x-auto rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] text-slate-800 dark:bg-slate-950 dark:text-sky-300">
          {block.codeHint}
        </code>
      </div>
    </div>
  );
}

function PipelineDropSlot({
  slot,
  placedBlock,
  canPlaceSelected,
  onClickSlot,
}: {
  slot: (typeof PIPELINE_SLOTS)[number];
  placedBlock: PipelineBlock | null;
  canPlaceSelected: boolean;
  onClickSlot: (slotId: PipelineSlotId) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: slot.id });

  return (
    <div
      ref={setNodeRef}
      onClick={() => {
        if (!placedBlock && canPlaceSelected) onClickSlot(slot.id);
      }}
      role={!placedBlock && canPlaceSelected ? 'button' : undefined}
      tabIndex={!placedBlock && canPlaceSelected ? 0 : undefined}
      onKeyDown={(e) => {
        if (!placedBlock && canPlaceSelected && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClickSlot(slot.id);
        }
      }}
      data-pipeline-slot={slot.id}
      className={`min-h-[92px] rounded-xl border-2 border-dashed p-3 transition-colors ${
        placedBlock
          ? 'border-emerald-400 border-solid bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/30'
          : isOver
            ? 'border-indigo-500 bg-indigo-50 dark:border-indigo-400 dark:bg-indigo-950/50'
            : canPlaceSelected
              ? 'cursor-pointer border-indigo-400 bg-indigo-50/40 hover:bg-indigo-50 dark:border-indigo-600 dark:bg-indigo-950/20'
              : 'border-slate-300 bg-slate-50/80 dark:border-slate-700 dark:bg-slate-900/50'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-900 font-mono text-xs font-bold text-white dark:bg-slate-200 dark:text-slate-950">
            {slot.order}
          </span>
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100">{slot.title}</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">{slot.hint}</div>
          </div>
        </div>
        {placedBlock && (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        )}
      </div>

      {placedBlock && (
        <div className="mt-2 rounded-lg border border-emerald-200 bg-white/90 p-2 dark:border-emerald-800 dark:bg-slate-900/90">
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
            {placedBlock.label}
          </div>
          <code className="mt-1 block overflow-x-auto font-mono text-[11px] text-emerald-800 dark:text-emerald-300">
            {placedBlock.codeHint}
          </code>
        </div>
      )}
    </div>
  );
}

export function PatternPipelineStage({
  challenge,
  initialCleared,
  mistakes,
  muted,
  onMistake,
  onUseHint,
  onComplete,
  onAdvance,
}: {
  challenge: DsaGameChallenge;
  initialCleared: boolean;
  mistakes: number;
  muted: boolean;
  onMistake: () => void;
  onUseHint: () => void;
  onComplete: () => void;
  onAdvance: () => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const [placed, setPlaced] = useState<Record<PipelineSlotId, PipelineBlock | null>>(() => {
    if (!initialCleared) return { init: null, loop: null, transition: null, return: null };
    return {
      init: challenge.pipelineBlocks.find((b) => b.targetSlot === 'init') ?? null,
      loop: challenge.pipelineBlocks.find((b) => b.targetSlot === 'loop') ?? null,
      transition: challenge.pipelineBlocks.find((b) => b.targetSlot === 'transition') ?? null,
      return: challenge.pipelineBlocks.find((b) => b.targetSlot === 'return') ?? null,
    };
  });

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [rejectedIds, setRejectedIds] = useState<string[]>([]);
  const [hintOpen, setHintOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: 'good' | 'warn';
    title: string;
    detail: string;
  } | null>(null);

  const shuffledBlocks = useMemo(
    () => deterministicShuffle(challenge.pipelineBlocks, `${challenge.id}-pipe`),
    [challenge.id, challenge.pipelineBlocks],
  );

  const placedIds = new Set(
    Object.values(placed)
      .filter((b): b is PipelineBlock => Boolean(b))
      .map((b) => b.id),
  );

  const isCleared = Boolean(
    placed.init && placed.loop && placed.transition && placed.return,
  );
  const remainingBlocks = shuffledBlocks.filter((b) => !placedIds.has(b.id));

  const tryPlace = (blockId: string, slotId: PipelineSlotId) => {
    if (placed[slotId]) return;
    const block = challenge.pipelineBlocks.find((b) => b.id === blockId);
    if (!block) return;

    if (block.targetSlot === null) {
      gameSfx.trap(muted);
      setRejectedIds((prev) => (prev.includes(block.id) ? prev : [...prev, block.id]));
      onMistake();
      setSelectedBlockId(null);
      setFeedback({
        tone: 'warn',
        title: `Bug block caught: "${block.label}"`,
        detail: block.explanation,
      });
      return;
    }

    if (block.targetSlot !== slotId) {
      gameSfx.trap(muted);
      onMistake();
      setFeedback({
        tone: 'warn',
        title: 'Wrong step order',
        detail: `"${block.label}" is a real step, just placed in the wrong slot.`,
      });
      return;
    }

    const nextPlaced = { ...placed, [slotId]: block };
    setPlaced(nextPlaced);
    setSelectedBlockId(null);
    setFeedback({
      tone: 'good',
      title: `Step locked: ${block.label}`,
      detail: block.explanation,
    });

    if (nextPlaced.init && nextPlaced.loop && nextPlaced.transition && nextPlaced.return) {
      gameSfx.stageClear(muted);
      onComplete();
    } else {
      gameSfx.correct(muted);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    tryPlace(String(active.id), String(over.id) as PipelineSlotId);
  };

  const handleOpenHint = () => {
    if (!hintOpen) {
      setHintOpen(true);
      onUseHint();
    } else {
      setHintOpen(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-1">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            Stage 2 · Pattern Pipeline Builder ({challenge.pattern})
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">{challenge.pipelinePrompt}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
            {placedIds.size}/4 steps · {mistakes} {mistakes === 1 ? 'miss' : 'misses'}
          </span>
          <button
            type="button"
            onClick={handleOpenHint}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 whitespace-nowrap"
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Hint
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaced({ init: null, loop: null, transition: null, return: null });
              setSelectedBlockId(null);
              setFeedback(null);
              setRejectedIds([]);
            }}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:text-white"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {hintOpen && (
        <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-3 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          <strong>Target Complexity Clue:</strong> Optimal time is{' '}
          <code className="font-mono font-bold">{challenge.targetTime}</code> and space is{' '}
          <code className="font-mono font-bold">{challenge.targetSpace}</code>.{' '}
          {challenge.hints[0]}
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
            feedback.tone === 'good'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
          }`}
        >
          {feedback.tone === 'good' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          )}
          <div>
            <div className="font-bold">{feedback.title}</div>
            <p className="mt-0.5 leading-relaxed opacity-95">{feedback.detail}</p>
          </div>
        </div>
      )}

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="grid gap-4 lg:grid-cols-[1fr_1.05fr]">
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              Algorithm Step Pool ({remainingBlocks.length} left · drag or click to place)
            </h4>
            {isCleared && (
              <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-200">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Pipeline Blueprint Assembled
                </div>
                <p className="mt-1 text-xs text-emerald-900/85 dark:text-emerald-100/80">
                  Now translate this blueprint into complete runnable JavaScript and get judged on correctness, time, and space.
                </p>
                <button
                  type="button"
                  onClick={onAdvance}
                  className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                >
                  Continue to Stage 3: Code &amp; Complexity Judge
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
            <div className={`space-y-2.5 ${isCleared ? 'opacity-55' : ''}`}>
              {remainingBlocks.map((block) => (
                <DraggablePipelineBlock
                  key={block.id}
                  block={block}
                  isSelected={selectedBlockId === block.id}
                  isRejected={rejectedIds.includes(block.id)}
                  onSelect={(b) =>
                    setSelectedBlockId((prev) => (prev === b.id ? null : b.id))
                  }
                />
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              Execution Sequence (1 → 4)
            </h4>
            {PIPELINE_SLOTS.map((slot) => (
              <PipelineDropSlot
                key={slot.id}
                slot={slot}
                placedBlock={placed[slot.id]}
                canPlaceSelected={Boolean(selectedBlockId)}
                onClickSlot={(slotId) => {
                  if (selectedBlockId) tryPlace(selectedBlockId, slotId);
                }}
              />
            ))}
          </div>
        </div>
      </DndContext>
    </div>
  );
}
