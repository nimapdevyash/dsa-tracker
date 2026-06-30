import mongoose, { Schema, Document, Types } from 'mongoose'

export interface ProgressDocument extends Document {
  userId: Types.ObjectId
  topicId: Types.ObjectId
  completed: boolean
  completedAt: Date | null
  notes: string
  createdAt: Date
  updatedAt: Date
}

const ProgressSchema = new Schema<ProgressDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic', required: true },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
)

ProgressSchema.index({ userId: 1, topicId: 1 }, { unique: true })
ProgressSchema.index({ userId: 1, completed: 1 })
ProgressSchema.index({ userId: 1, completedAt: 1 })

export default mongoose.models.Progress || mongoose.model<ProgressDocument>('Progress', ProgressSchema)
