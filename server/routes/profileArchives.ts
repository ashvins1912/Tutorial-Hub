import express from 'express';
import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';
import { isMongoConnected } from '../db/connectMongo';
import { archiveLimit, archiveBytes, archiveNameValid } from '../../shared/profileArchives';

// Each authenticated owner has a fixed set of unique MongoDB keys. Competing
// writers cannot overfill the quota. A new public ID prevents stale deletes.
const Archive = mongoose.model(
  'ProfileArchive',
  new mongoose.Schema(
    {
      _id: { type: String, required: true },
      fileId: { type: String, required: true },
      name: { type: String, required: true },
      size: { type: Number, required: true },
      createdAt: { type: Date, required: true },
      bytes: { type: Buffer, required: true, select: false },
    },
    { bufferCommands: false },
  ),
);
const slots = (owner: string) => Array.from({ length: archiveLimit }, (_, i) => owner + ':' + i);
const metadata = (f: { fileId: string; name: string; size: number; createdAt: Date }) => ({
  id: f.fileId,
  name: f.name,
  size: f.size,
  createdAt: f.createdAt,
});

// Only inspect container markers. Never unpack, serve inline or execute entries.
export function matchesArchive(name: string, body: Buffer) {
  if (/\.zip$/i.test(name)) {
    if (body.length < 22) return false;
    const first = body.readUInt32LE(0);
    if (first !== 0x04034b50 && first !== 0x06054b50) return false;
    for (let i = body.length - 22; i >= Math.max(0, body.length - 65557); i--) {
      if (body.readUInt32LE(i) !== 0x06054b50 || i + 22 + body.readUInt16LE(i + 20) !== body.length) continue;
      if (!i) return body.subarray(4, 20).every((x) => x === 0);
      const offset = body.readUInt32LE(i + 16);
      if (
        offset + 46 <= i &&
        body.readUInt32LE(offset) === 0x02014b50 &&
        offset + body.readUInt32LE(i + 12) <= i
      )
        return true;
    }
    return false;
  }
  if (
    !/\.tar$/i.test(name) ||
    body.length < 1024 ||
    body.length % 512 !== 0 ||
    body.subarray(-1024).some((x) => x !== 0)
  )
    return false;
  if (body.every((x) => x === 0)) return true;
  const field = body.toString('latin1', 148, 156).replace(/\0/g, '').trim();
  const sum = body.subarray(0, 512).reduce((s, x, i) => s + (i >= 148 && i < 156 ? 32 : x), 0);
  return /^[0-7]+$/.test(field) && parseInt(field, 8) === sum;
}

const router = express.Router();
router.use((req, res, next) => {
  res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
  if (!req.authUser?.id) return res.status(401).json({ message: 'Sign in to manage files.' });
  if (!isMongoConnected())
    return res.status(503).json({ message: 'File storage is unavailable. MongoDB must be connected.' });
  next();
});
router.get('/', async (req, res, next) => {
  try {
    const rows = await Archive.find({ _id: { $in: slots(req.authUser!.id) } }).sort({ createdAt: -1 });
    res.json(rows.map(metadata));
  } catch (error) {
    next(error);
  }
});
const readArchive = express.raw({ type: 'application/octet-stream', limit: archiveBytes, inflate: false });
router.post('/', readArchive, async (req, res, next) => {
  let name: string;
  try {
    name = decodeURIComponent(req.get('X-Archive-Name') || '');
  } catch {
    name = '';
  }
  if (!archiveNameValid(name))
    return res.status(400).json({ message: 'Use a simple ZIP or TAR filename up to 200 bytes.' });
  if (!Buffer.isBuffer(req.body) || !matchesArchive(name, req.body))
    return res
      .status(415)
      .json({ message: 'Choose a ZIP or uncompressed TAR archive that matches its extension.' });
  try {
    const keys = slots(req.authUser!.id);
    const used = new Set(await Archive.distinct('_id', { _id: { $in: keys } }));
    for (const _id of keys) {
      if (used.has(_id)) continue;
      try {
        const row = await Archive.create({
          _id,
          name,
          bytes: req.body,
          size: req.body.length,
          fileId: randomUUID(),
          createdAt: new Date(),
        });
        return res.status(201).json(metadata(row));
      } catch (error) {
        if ((error as { code?: number }).code !== 11000) throw error;
      }
    }
    res.status(409).json({ message: 'File limit reached. Delete an archive before uploading another.' });
  } catch (error) {
    next(error);
  }
});
router.get('/:id', async (req, res, next) => {
  try {
    const row = await Archive.findOne({
      _id: { $in: slots(req.authUser!.id) },
      fileId: req.params.id,
    }).select('+bytes');
    if (!row) return res.status(404).json({ message: 'Archive not found.' });
    res.attachment(row.name).type('application/octet-stream').send(Buffer.from(row.bytes));
  } catch (error) {
    next(error);
  }
});
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await Archive.deleteOne({ _id: { $in: slots(req.authUser!.id) }, fileId: req.params.id });
    if (!result.deletedCount) return res.status(404).json({ message: 'Archive not found.' });
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
const onError: express.ErrorRequestHandler = (err, _req, res, _next) => {
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Archive exceeds 12 MiB.' });
  res.status(503).json({ message: 'File request failed. Refresh your file list and try again.' });
};
router.use(onError);
export default router;
