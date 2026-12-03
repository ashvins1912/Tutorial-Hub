import mongoose, { Schema, Document } from 'mongoose';

export interface IAIAcademyProgress extends Document {
  userId: string;
  lessonId: string;
  completed: boolean;
  completedAt: Date | null;
  quizAttempts: number;
  quizPassed: boolean;
  quizLastCorrect: boolean | null;
  lastAccessedAt: Date;
  practiceCompletedAt: Date | null;
  revisionStageIndex: number;
  revisionIntervalDays: number;
  nextReviewAt: Date | null;
  lastReviewedAt: Date | null;
  consecutiveCorrectReviews: number;
  reviewHistory: Array<{ attemptedAt: Date; correct: boolean; intervalDays: number; stageIndex: number }>;
}

const AIAcademyProgressSchema = new Schema<IAIAcademyProgress>({
  userId: { type: String, required: true, index: true },
  lessonId: { type: String, required: true, maxlength: 120 },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date, default: null },
  quizAttempts: { type: Number, min: 0, default: 0 },
  quizPassed: { type: Boolean, default: false },
  quizLastCorrect: { type: Boolean, default: null },
  lastAccessedAt: { type: Date, default: Date.now },
  practiceCompletedAt: { type: Date, default: null },
  revisionStageIndex: { type: Number, min: -1, max: 4, default: -1 },
  revisionIntervalDays: { type: Number, enum: [0, 1, 3, 7, 14, 30], default: 0 },
  nextReviewAt: { type: Date, default: null },
  lastReviewedAt: { type: Date, default: null },
  consecutiveCorrectReviews: { type: Number, min: 0, default: 0 },
  reviewHistory: {
    type: [{
      attemptedAt: { type: Date, required: true },
      correct: { type: Boolean, required: true },
      intervalDays: { type: Number, enum: [1, 3, 7, 14, 30], required: true },
      stageIndex: { type: Number, min: 0, max: 4, required: true },
    }],
    default: [],
  },
}, { timestamps: true });

AIAcademyProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });
AIAcademyProgressSchema.index({ userId: 1, lastAccessedAt: -1 });
AIAcademyProgressSchema.index({ userId: 1, nextReviewAt: 1 });

export const AIAcademyProgress: mongoose.Model<IAIAcademyProgress> =
  (mongoose.models.AIAcademyProgress as mongoose.Model<IAIAcademyProgress> | undefined) ||
  mongoose.model<IAIAcademyProgress>('AIAcademyProgress', AIAcademyProgressSchema);
