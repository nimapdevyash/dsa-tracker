import mongoose, { Schema, Document, Types } from 'mongoose'

export interface TopicDocument extends Document {
  groupId: Types.ObjectId
  sectionId: Types.ObjectId
  name: string
  difficulty: 'easy' | 'medium' | 'hard'
  description: string
  tags: string[]
  dsCategories: string[]
  useCaseCategories: string[]
  order: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const TopicSchema = new Schema<TopicDocument>(
  {
    groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true },
    sectionId: { type: Schema.Types.ObjectId, ref: 'Section', required: true },
    name: { type: String, required: true, trim: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    description: { type: String, default: '' },
    tags: [{ type: String }],
    dsCategories: [{ type: String }],
    useCaseCategories: [{ type: String }],
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
)

TopicSchema.index({ groupId: 1, order: 1 })
TopicSchema.index({ sectionId: 1 })
TopicSchema.index({ dsCategories: 1 })
TopicSchema.index({ difficulty: 1 })

export default mongoose.models.Topic || mongoose.model<TopicDocument>('Topic', TopicSchema)
