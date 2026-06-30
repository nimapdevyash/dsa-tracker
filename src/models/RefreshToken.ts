import mongoose, { Schema, Document, Types } from 'mongoose'

export interface RefreshTokenDocument extends Document {
  userId: Types.ObjectId
  tokenId: string
  expiresAt: Date
  revokedAt: Date | null
  createdAt: Date
}

const RefreshTokenSchema = new Schema<RefreshTokenDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    tokenId: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true }
)

RefreshTokenSchema.index({ tokenId: 1 })
RefreshTokenSchema.index({ userId: 1 })
RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }) // TTL auto-clean

export default mongoose.models.RefreshToken ||
  mongoose.model<RefreshTokenDocument>('RefreshToken', RefreshTokenSchema)
