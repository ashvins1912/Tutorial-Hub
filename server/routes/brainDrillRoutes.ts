import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { requireAuth } from '../middleware/requireAuth';
import { isMongoConnected } from '../db/connectMongo';
import { dateKey, initial, transition, type Progress } from '../../shared/brainDrill';

type Doc = { _id: string; alias: string; state: Progress };
const schema = new mongoose.Schema<Doc>(
  { _id: String, alias: String, state: { type: mongoose.Schema.Types.Mixed, required: true } },
  { versionKey: false, minimize: false },
);
schema.index({ 'state.today': 1, 'state.dailyXP': -1, alias: 1 });
const Model: mongoose.Model<Doc> = mongoose.models.BrainDrill || mongoose.model<Doc>('BrainDrill', schema);
const local = new Map<string, Doc>();
const router = Router();
router.use(requireAuth);
router.use((_req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  if (!isMongoConnected() && process.env.NODE_ENV === 'production')
    return res.status(503).json({ error: 'Progress storage is unavailable.' });
  next();
});
async function get(id: string, persistent: boolean) {
  const fresh: Doc = { _id: id, alias: 'Player ' + randomUUID().slice(0, 8), state: initial() };
  if (persistent)
    return (await Model.findOneAndUpdate(
      { _id: id },
      { $setOnInsert: fresh },
      { upsert: true, new: true },
    ).lean())!;
  if (!local.has(id)) local.set(id, fresh);
  return local.get(id)!;
}
// Optional Redis REST cache. Only anonymous display rows leave the database.
// Cache keys are scoped to a UTC day and values expire after 30 seconds.
type Entry = { alias: string; xp: number; streak: number };
async function cache(command: string[]) {
  const url = process.env.BRAIN_REDIS_REST_URL,
    token = process.env.BRAIN_REDIS_REST_TOKEN;
  if (!url?.startsWith('https://') || !token) return null;
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      redirect: 'error',
      body: JSON.stringify(command),
      signal: AbortSignal.timeout(700),
    });
    return r.ok ? (await r.json()).result : null;
  } catch {
    return null;
  }
}
async function board(persistent: boolean, today: string): Promise<Entry[]> {
  const key = 'tutorial-hub:brain:v1:' + today;
  const cached = persistent && (await cache(['GET', key]));
  if (cached) {
    try {
      const rows = JSON.parse(cached);
      if (
        Array.isArray(rows) &&
        rows.length <= 10 &&
        rows.every(
          (r) => /^Player [a-f0-9]{8}$/.test(r.alias) && Number.isInteger(r.xp) && Number.isInteger(r.streak),
        )
      )
        return rows.map(({ alias, xp, streak }) => ({ alias, xp, streak }));
    } catch {
      /* Recompute from the authoritative records. */
    }
  }
  const docs = persistent
    ? await Model.find(
        { 'state.today': today, 'state.dailyXP': { $gt: 0 } },
        { alias: 1, 'state.dailyXP': 1, 'state.streak': 1 },
      )
        .sort({ 'state.dailyXP': -1, alias: 1 })
        .limit(10)
        .lean()
    : [...local.values()]
        .filter((r) => r.state.today === today && r.state.dailyXP > 0)
        .sort((a, b) => b.state.dailyXP - a.state.dailyXP || a.alias.localeCompare(b.alias))
        .slice(0, 10);
  const rows = docs.map((r) => ({ alias: r.alias, xp: r.state.dailyXP, streak: r.state.streak }));
  if (persistent) await cache(['SET', key, JSON.stringify(rows), 'EX', '30']);
  return rows;
}
router.get('/', async (req, res) => {
  try {
    const persistent = isMongoConnected(),
      doc = await get(req.authUser!.id, persistent);
    const leaders = await board(persistent, dateKey(Date.now()));
    res.json({ state: doc.state, alias: doc.alias, leaders, persistent, now: Date.now() });
  } catch {
    res.status(503).json({ error: 'Progress unavailable' });
  }
});
router.post('/', async (req, res) => {
  try {
    const id = req.authUser!.id,
      persistent = isMongoConnected();
    const doc = await get(id, persistent);
    const conflict = () => res.status(409).json({ error: 'Progress changed. Reload your drill.' });
    if (req.body?.revision !== doc.state.revision) return conflict();
    let state: Progress;
    const now = Date.now();
    try {
      state = transition(doc.state, req.body.action, now);
    } catch {
      return res.status(400).json({ error: 'Invalid drill action' });
    }
    if (persistent) {
      const write = await Model.updateOne(
        { _id: id, 'state.revision': doc.state.revision },
        { $set: { state } },
      );
      if (!write.modifiedCount) return conflict();
    } else {
      if (local.get(id) !== doc) return conflict();
      local.set(id, { ...doc, state });
    }
    res.json({ state, now: Date.now() });
  } catch {
    res.status(503).json({ error: 'Unable to save this drill' });
  }
});
export default router;
