import mongoose, { Schema, Document } from 'mongoose';

export type StoredRagChunk = {
  id: string;
  text: string;
  ordinal: number;
  start: number;
  end: number;
  embedding: number[];
};

export interface IProductionRagDocument extends Document {
  userId: string;
  title: string;
  sourceType: 'text' | 'markdown';
  contentHash: string;
  chunks: StoredRagChunk[];
  createdAt: Date;
  updatedAt: Date;
}

const ChunkSchema = new Schema<StoredRagChunk>({
  id: { type: String, required: true, maxlength: 180 },
  text: { type: String, required: true, maxlength: 4000 },
  ordinal: { type: Number, required: true, min: 1 },
  start: { type: Number, required: true, min: 0 },
  end: { type: Number, required: true, min: 1 },
  embedding: { type: [Number], required: true, validate: (values: number[]) => values.length >= 2 && values.length <= 8192 },
}, { _id: false });

const ProductionRagDocumentSchema = new Schema<IProductionRagDocument>({
  userId: { type: String, required: true, index: true, maxlength: 128 },
  title: { type: String, required: true, maxlength: 120 },
  sourceType: { type: String, enum: ['text', 'markdown'], required: true },
  contentHash: { type: String, required: true, maxlength: 64 },
  chunks: { type: [ChunkSchema], required: true, validate: (values: StoredRagChunk[]) => values.length > 0 && values.length <= 100 },
}, { timestamps: true });

ProductionRagDocumentSchema.index({ userId: 1, contentHash: 1 }, { unique: true });
ProductionRagDocumentSchema.index({ userId: 1, updatedAt: -1 });

export const ProductionRagDocument: mongoose.Model<IProductionRagDocument> =
  (mongoose.models.ProductionRagDocument as mongoose.Model<IProductionRagDocument> | undefined) ||
  mongoose.model<IProductionRagDocument>('ProductionRagDocument', ProductionRagDocumentSchema);
