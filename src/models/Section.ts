import mongoose, { Schema, Document } from 'mongoose'

export interface SectionDocument extends Document {
  key: string
  name: string
  emoji: string
  description: string
  color: string
  order: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const SectionSchema = new Schema<SectionDocument>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    emoji: { type: String, required: true, default: '📚' },
    description: { type: String, default: '' },
    color: { type: String, default: 'alg' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
)

SectionSchema.index({ key: 1 })
SectionSchema.index({ order: 1 })

export default mongoose.models.Section || mongoose.model<SectionDocument>('Section', SectionSchema)
