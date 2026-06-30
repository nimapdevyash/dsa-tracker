import mongoose, { Schema, Document } from 'mongoose'

export interface OTPRequestDocument extends Document {
  email: string
  otpHash: string
  expiresAt: Date
  attempts: number
  sentCount: number
  windowStart: Date
  createdAt: Date
  updatedAt: Date
}

const OTPRequestSchema = new Schema<OTPRequestDocument>(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    // Rate limiting: how many OTPs sent in current window
    sentCount: { type: Number, default: 1 },
    windowStart: { type: Date, default: () => new Date() },
  },
  { timestamps: true }
)

OTPRequestSchema.index({ email: 1 })
OTPRequestSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }) // TTL index, auto-delete

export default mongoose.models.OTPRequest ||
  mongoose.model<OTPRequestDocument>('OTPRequest', OTPRequestSchema)
