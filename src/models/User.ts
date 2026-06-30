import mongoose, { Schema, Document } from 'mongoose'

export interface UserDocument extends Document {
  email: string
  name: string
  role: 'user' | 'admin'
  lastLogin: Date | null
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<UserDocument>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    lastLogin: { type: Date, default: null },
  },
  { timestamps: true }
)

UserSchema.index({ email: 1 })

export default mongoose.models.User || mongoose.model<UserDocument>('User', UserSchema)
