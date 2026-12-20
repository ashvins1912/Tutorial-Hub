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
  Lightbulb,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { DsaGameChallenge, FoundationCard, FoundationSlotId } from '../types';
import { gameSfx } from '../engine/soundEffects';

const FOUNDATION_SLOTS: Array<{
  id: FoundationSlotId;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'budget',
    title: '1. Constraint & Time Budget',
    subtitle: 'What complexity class does input size N demand?',
  },
  {
    id: 'structure',
    title: '2. Core Data Structure / Pattern',
    subtitle: 'Which structure removes the brute-force bottleneck?',
  },
  {
    id: 'invariant',
    title: '3. Key Loop Invariant',
    subtitle: 'What rule stays true on every iteration?',
  },
];

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  let seed = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    seed ^= seedStr.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const j = Math.abs(seed) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function DraggableCard({
  card,
  isSelected,
  isRejected,
  onSelect,
}: {
  card: FoundationCard;
  isSelected: boolean;
  isRejected: boolean;
  onSelect: (card: FoundationCard) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: card.id,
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
      className={`group flex min-h-[68px] cursor-grab select-none items-start gap-2.5 rounded-xl border p-3 text-left transition-colors active:cursor-grabbing ${
        isDragging
          ? 'border-sky-500 bg-sky-50 shadow-lg dark:border-sky-400 dark:bg-sky-950/60'
          : isSelected
            ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-500/30 dark:border-sky-400 dark:bg-sky-950/40'
            : isRejected
              ? 'border-amber-300 bg-amber-50/70 dark:border-amber-700 dark:bg-amber-950/30'
              : 'border-slate-200 bg-white hover:border-sky-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-sky-500'
      }`}
      onClick={() => onSelect(card)}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(card);
        }
      }}
    >
      <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 group-hover:text-sky-600 dark:text-slate-500" aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">
        <div className="text-xs font-bold leading-snug text-slate-900 dark:text-slate-100">
          {card.label}
        </div>
        <div className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
          {card.detail}
        </div>
        {isSelected && (
          <div className="pt-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-400">
            Selected — pick a target slot
          </div>
        )}
      </div>
    </div>
  );
}

function DropSlot({
  slot,
  placedCard,
  canPlaceSelected,
  onClickSlot,
}: {
  slot: (typeof FOUNDATION_SLOTS)[number];
  placedCard: FoundationCard | null;
  canPlaceSelected: boolean;
  onClickSlot: (slotId: FoundationSlotId) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: slot.id });

  return (
    <div
      ref={setNodeRef}
      onClick={() => {
        if (!placedCard && canPlaceSelected) onClickSlot(slot.id);
      }}
      role={!placedCard && canPlaceSelected ? 'button' : undefined}
      tabIndex={!placedCard && canPlaceSelected ? 0 : undefined}
      onKeyDown={(e) => {
        if (!placedCard && canPlaceSelected && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClickSlot(slot.id);
        }
      }}
      data-foundation-slot={slot.id}
      className={`min-h-[104px] rounded-xl border-2 border-dashed p-3.5 transition-colors ${
        placedCard
          ? 'border-emerald-400 border-solid bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/30'
          : isOver
            ? 'border-sky-500 bg-sky-50 dark:border-sky-400 dark:bg-sky-950/50'
            : canPlaceSelected
              ? 'cursor-pointer border-sky-400 bg-sky-50/40 hover:bg-sky-50 dark:border-sky-600 dark:bg-sky-950/20'
              : 'border-slate-300 bg-slate-50/80 dark:border-slate-700 dark:bg-slate-900/50'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">{slot.title}</h4>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">{slot.subtitle}</p>
        </div>
        {placedCard && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Locked
          </span>
        )}
      </div>

      {placedCard ? (
        <div className="mt-2.5 rounded-lg border border-emerald-200 bg-white/90 p-2.5 dark:border-emerald-800 dark:bg-slate-900/90">
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
            {placedCard.label}
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-emerald-800 dark:text-emerald-300">
            {placedCard.explanation}
          </p>
        </div>
      ) : (
        <div className="mt-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {canPlaceSelected
            ? 'Click here to assign the selected card'
            : 'Drop the matching reasoning card here'}
        </div>
      )}
    </div>
  );
}

export function FoundationPuzzleStage({
  challenge,
  initialCleared,
  mistakes,
  muted,
  onMistake,
  onComplete,
  onAdvance,
}: {
  challenge: DsaGameChallenge;
  initialCleared: boolean;
  mistakes: number;
  muted: boolean;
  onMistake: () => void;
  onComplete: () => void;
  onAdvance: () => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const [placed, setPlaced] = useState<Record<FoundationSlotId, FoundationCard | null>>(() => {
    if (!initialCleared) return { budget: null, structure: null, invariant: null };
    return {
      budget: challenge.foundationCards.find((c) => c.targetSlot === 'budget') ?? null,
      structure: challenge.foundationCards.find((c) => c.targetSlot === 'structure') ?? null,
      invariant: challenge.foundationCards.find((c) => c.targetSlot === 'invariant') ?? null,
    };
  });

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [rejectedIds, setRejectedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{
    tone: 'good' | 'warn';
    title: string;
    detail: string;
  } | null>(null);

  const shuffledCards = useMemo(
    () => deterministicShuffle(challenge.foundationCards, challenge.id),
    [challenge.id, challenge.foundationCards],
  );

  const placedIds = new Set(
    Object.values(placed)
      .filter((c): c is FoundationCard => Boolean(c))
      .map((c) => c.id),
  );

  const isCleared = Boolean(placed.budget && placed.structure && placed.invariant);
  const remainingCards = shuffledCards.filter((c) => !placedIds.has(c.id));

  const tryPlace = (cardId: string, slotId: FoundationSlotId) => {
    if (placed[slotId]) return;
    const card = challenge.foundationCards.find((c) => c.id === cardId);
    if (!card) return;

    if (card.targetSlot === null) {
      gameSfx.trap(muted);
      setRejectedIds((prev) => (prev.includes(card.id) ? prev : [...prev, card.id]));
      onMistake();
      setSelectedCardId(null);
      setFeedback({
        tone: 'warn',
        title: `Trap avoided: "${card.label}"`,
        detail: card.explanation,
      });
      return;
    }

    if (card.targetSlot !== slotId) {
      gameSfx.trap(muted);
      onMistake();
      setFeedback({
        tone: 'warn',
        title: 'Right idea, different slot',
        detail: `"${card.label}" is valid, but it answers a different reasoning question. Try another slot.`,
      });
      return;
    }

    const nextPlaced = { ...placed, [slotId]: card };
    setPlaced(nextPlaced);
    setSelectedCardId(null);
    setFeedback({
      tone: 'good',
      title: `Locked: ${card.label}`,
      detail: card.explanation,
    });

    if (nextPlaced.budget && nextPlaced.structure && nextPlaced.invariant) {
      gameSfx.stageClear(muted);
      onComplete();
    } else {
      gameSfx.correct(muted);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    tryPlace(String(active.id), String(over.id) as FoundationSlotId);
  };

  const handleReset = () => {
    setPlaced({ budget: null, structure: null, invariant: null });
    setSelectedCardId(null);
    setFeedback(null);
    setRejectedIds([]);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Stage 1 · Foundation Reasoning Match
            </h3>
            <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
              {placedIds.size}/3 slots · {mistakes} {mistakes === 1 ? 'miss' : 'misses'}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {challenge.summary}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {challenge.constraints.map((c) => (
              <span
                key={c}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {c}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900/70 dark:bg-indigo-950/30">
          <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-800 dark:text-indigo-300">
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            Mental Model Anchor · {challenge.desiAnalogy.hook}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-indigo-950/85 dark:text-indigo-100/85">
            {challenge.desiAnalogy.intuition}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
            feedback.tone === 'good'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
          }`}
        >
          {feedback.tone === 'good' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          )}
          <div>
            <div className="font-bold">{feedback.title}</div>
            <p className="mt-0.5 leading-relaxed opacity-95">{feedback.detail}</p>
          </div>
        </div>
      )}

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="grid gap-4 lg:grid-cols-[1fr_1.05fr]">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                Clue Card Deck ({remainingCards.length} left · drag or click to place)
              </h4>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:text-white"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset
              </button>
            </div>
            <div className="space-y-2.5">
              {isCleared && (
                <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-200">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Foundation Reasoning Cleared
                  </div>
                  <p className="mt-1 text-xs text-emerald-900/85 dark:text-emerald-100/80">
                    {mistakes === 0
                      ? 'Flawless read — zero traps triggered! Full +250 pts locked for Stage 1.'
                      : `Cleared with ${mistakes} ${mistakes === 1 ? 'detour' : 'detours'}. Ready to assemble the algorithm pipeline.`}
                  </p>
                  <button
                    type="button"
                    onClick={onAdvance}
                    className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                  >
                    Continue to Stage 2: Pattern Pipeline
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
              <div className={`space-y-2.5 ${isCleared ? 'opacity-55' : ''}`}>
                {remainingCards.map((card) => (
                  <DraggableCard
                    key={card.id}
                    card={card}
                    isSelected={selectedCardId === card.id}
                    isRejected={rejectedIds.includes(card.id)}
                    onSelect={(c) =>
                      setSelectedCardId((prev) => (prev === c.id ? null : c.id))
                    }
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              Reasoning Blueprint Slots
            </h4>
            <div className="space-y-2.5">
              {FOUNDATION_SLOTS.map((slot) => (
                <DropSlot
                  key={slot.id}
                  slot={slot}
                  placedCard={placed[slot.id]}
                  canPlaceSelected={Boolean(selectedCardId)}
                  onClickSlot={(slotId) => {
                    if (selectedCardId) tryPlace(selectedCardId, slotId);
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </DndContext>
    </div>
  );
}
