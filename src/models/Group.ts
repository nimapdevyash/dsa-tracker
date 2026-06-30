import mongoose, { Schema, Document, Types } from 'mongoose'

export interface GroupDocument extends Document {
  sectionId: Types.ObjectId
  name: string
  emoji: string
  description: string
  tags: string[]
  dsCategories: string[]
  useCaseCategories: string[]
  order: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const GroupSchema = new Schema<GroupDocument>(
  {
    sectionId: { type: Schema.Types.ObjectId, ref: 'Section', required: true },
    name: { type: String, required: true, trim: true },
    emoji: { type: String, default: '📁' },
    description: { type: String, default: '' },
    tags: [{ type: String }],
    dsCategories: [{ type: String }],
    useCaseCategories: [{ type: String }],
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
)

GroupSchema.index({ sectionId: 1, order: 1 })

export default mongoose.models.Group || mongoose.model<GroupDocument>('Group', GroupSchema)
