import { randomInt, randomUUID } from 'node:crypto';
import express from 'express';
import mongoose from 'mongoose';
import { SPACED_REVISION_INTERVALS } from '../../shared/masteryEngine';
import { scenarios } from '../data/workshopChecks';
import { isMongoConnected } from '../db/connectMongo';
import { requireAuth } from '../middleware/requireAuth';

type Progress = { attempts: number; last: number; best: number; due: number; level: number };
type Round = {
  token: string;
  n: number;
  correct: number;
  used: number[];
  progress?: Progress;
};

type StoredRound = { _id: string; round: Round };
const recordSchema = new mongoose.Schema<StoredRound>(
  {
    _id: String,
    round: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { versionKey: false },
);
const RecordModel: mongoose.Model<StoredRound> =
  (mongoose.models.WorkshopPractice as mongoose.Model<StoredRound> | undefined) ||
  mongoose.model<StoredRound>('WorkshopPractice', recordSchema);
const memory = new Map<string, Round>();

// Exhaust the six inputs before reusing one. Even at the cycle boundary the input changes.
function nextRound(previous?: Round, progress?: Progress): Round {
  const used = previous && previous.used.length < 6 ? previous.used : [];
  const available = [4, 5, 6, 7, 8, 9].filter((n) => n !== previous?.n && !used.includes(n));
  const n = available[randomInt(available.length)];
  return {
    token: randomUUID(),
    n,
    correct: randomInt(2),
    used: [...used, n],
    ...(progress ? { progress } : {}),
  };
}

export function advance(progress: Progress | undefined, score: number, now: number): Progress {
  const due = progress && now >= progress.due;
  // Same-day repeats cannot advance a delayed review. Misses bring review back to tomorrow.
  const level =
    score < 2 || !progress ? 0 : Math.min(progress.level + Number(due), SPACED_REVISION_INTERVALS.length - 1);
  const next = now + SPACED_REVISION_INTERVALS[level] * 86400000;
  return {
    last: score,
    best: Math.max(progress?.best ?? 0, score),
    attempts: (progress?.attempts ?? 0) + 1,
    level,
    due: !progress || due ? next : Math.min(next, progress.due),
  };
}

const router = express.Router();
router.post('/:id/:action', requireAuth, async (req, res) => {
  res.set('Cache-Control', 'private, no-store');
  const { id, action } = req.params;
  if (!Object.hasOwn(scenarios, id) || !['open', 'grade'].includes(action))
    return res.status(404).json({ code: 'UNKNOWN_WORKSHOP' });
  const key = JSON.stringify(['v1', req.authUser!.id, id]);
  const persistent = isMongoConnected();
  if (!persistent && process.env.NODE_ENV === 'production')
    return res.status(503).json({ code: 'PRACTICE_STORAGE_UNAVAILABLE' });
  const conflict = () => res.status(409).json({ code: 'ROUND_CHANGED' });
  try {
    let round: Round | undefined;
    if (persistent) {
      const doc =
        action === 'open'
          ? await RecordModel.findOneAndUpdate(
              { _id: key },
              { $setOnInsert: { round: nextRound() } },
              { upsert: true, new: true },
            )
          : await RecordModel.findById(key);
      round = doc?.round;
    } else {
      round = memory.get(key);
      if (!round && action === 'open') {
        round = nextRound();
        memory.set(key, round);
      }
    }
    if (!round) return conflict();
    const [prompt, answer, calculation, principle, misconception, explanation] = scenarios[id](round.n);
    if (action === 'open') {
      return res.json({
        token: round.token,
        prompt,
        options: round.correct === 0 ? [principle, misconception] : [misconception, principle],
        progress: round.progress,
        persistent,
      });
    }
    const { token, choice, value } = req.body ?? {};
    if (token !== round.token) return conflict();
    if ((choice !== 0 && choice !== 1) || !Number.isSafeInteger(value))
      return res.status(400).json({ code: 'INVALID_ANSWERS' });
    const prediction = value === answer;
    const reasoning = choice === round.correct;
    const progress = advance(round.progress, Number(prediction) + Number(reasoning), Date.now());
    const replacement = nextRound(round, progress);
    // Only the learner's current round can be consumed, even with simultaneous submissions.
    if (persistent) {
      const write = await RecordModel.updateOne(
        { _id: key, 'round.token': token },
        { $set: { round: replacement } },
      );
      if (!write.modifiedCount) return conflict();
    } else memory.set(key, replacement);
    return res.json({
      progress,
      prediction,
      reasoning,
      answer,
      calculation,
      principle,
      explanation,
      persistent,
    });
  } catch {
    return res.status(503).json({ code: 'PRACTICE_STORAGE_UNAVAILABLE' });
  }
});
export default router;
