import mongoose from "mongoose";

const emailVerifySchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    codeHash: { type: String },
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

emailVerifySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const EmailVerify = mongoose.model("EmailVerify", emailVerifySchema);
export default EmailVerify;