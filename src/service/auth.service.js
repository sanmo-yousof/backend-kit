import crypto from "crypto";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import { comparePassword, hashPassword } from "../utils/hashing.js";
import sendEmail from "../utils/sendEmail.js";
import PasswordReset from "../models/passwordReset.model.js";
import requireFields from "../utils/validation/requireFields.js";
import {
  getPasswordResetTemplate,
  getVerifyEmailTemplate,
} from "./email.service.js";
import { checkPasswordLength } from "../utils/validation/checkPasswordLengt.js";
import normalizeEmail from "../utils/normalizeEmail.js";
import EmailVerify from "../models/emailVerify.model.js";
import env from "../config/env.js";

import { createNotificationService } from "./notification.service.js";

// Google Auth
const googleAuthService = async ({ email, name, profileImage }) => {
  const normalizedEmail = normalizeEmail(email);
  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    if (existingUser.provider !== "google") {
      throw new AppError("User already exists", 409);
    }

    return existingUser;
  }
  const user = await User.create({
    name: name || normalizedEmail.split("@")[0],
    email: normalizedEmail,
    provider: "google",
    profileImage: profileImage || null,
    isVerified: true,
    role: "user",
  });

  await createNotificationService({
    title:"New user registered",
    message:`A new user has registered with email: ${normalizedEmail}`,
    type:"sign-up"
  })

  return user;
};

// email password
const registerUser = async ({ name, email, password }) => {
  requireFields({ name, email, password });
  checkPasswordLength(password);
  const normalizedEmail = normalizeEmail(email);

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new AppError("User already exists", 409);
  }
  const hashedPassword = await hashPassword(password);

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    provider: "local",
    role:"user",
  });

  await createNotificationService({
    title:"New user registered",
    message:`A new user has registered with email: ${normalizedEmail}`,
    type:"sign-up"
  })

  return user;
};

// login user
const loginUser = async ({ email, password }) => {
  requireFields({ email, password });

  const existingUser = await User.findOne({
    email: normalizeEmail(email),
  }).select("+password");

  if (!existingUser || !existingUser.password) {
    throw new AppError("Invalid email or password", 401);
  }
  const isPasswordMatch = await comparePassword(
    password,
    existingUser.password,
  );
  if (!isPasswordMatch) {
    throw new AppError("Invalid email or password", 401);
  }

  return existingUser;
};

// auth user
const getUserResponse = (user) => {
  const userData = user.toObject();
  const { password, ...safeUser } = userData;
  return safeUser;
};

// update user
const ALLOWED_FIELDS = ["name", "profileImage"];

const updatedUser = async (id, updateData) => {
  const data = {};
  for (const key of ALLOWED_FIELDS) {
    if (updateData[key] !== undefined) data[key] = updateData[key];
  }

  if (Object.keys(data).length === 0) {
    throw new AppError("No valid fields provided", 400);
  }

  const user = await User.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true },
  ).select("-password");

  if (!user) {
    throw new AppError("User not found", 404);
  }
  return user;
};

// reset password
// send code
const hashCode = (code) =>
  crypto.createHash("sha256").update(code).digest("hex");

const sendResetCode = async (rawEmail) => {
  const email = normalizeEmail(rawEmail);

  requireFields({ email });

  const user = await User.findOne({ email });

  if (!user || user.provider !== "local") {
    throw new AppError("Invalid credentials", 400);
  }

  const code = crypto.randomInt(100000, 1000000).toString();

  await PasswordReset.findOneAndUpdate(
    { email },
    {
      $set: {
        codeHash: hashCode(code),
        attempts: 0,
        expiresAt: new Date(Date.now() + env.smtp.codeExpiredIn * 60 * 1000),
      },
      $unset: { resetTokenHash: "" },
    },
    { upsert: true },
  );

  // Load HTML template
  const html = await getPasswordResetTemplate({
    name: user.name,
    code,
    expired: env.smtp.codeExpiredIn,
  });

  // Send email
  await sendEmail({
    to: email,
    subject: "Reset Your Password",
    html,
  });
};

// verify code
const verifyResetCode = async ({ email: rawEmail, code }) => {
  const email = normalizeEmail(rawEmail);
  requireFields({ email, code });
  const record = await PasswordReset.findOne({ email });

  if (!record || !record.codeHash || record.expiresAt < Date.now()) {
    throw new AppError("Invalid or expired code", 400);
  }
  if (record.attempts >= 5) {
    throw new AppError("Too many attempts. Request a new code", 429);
  }
  if (record.codeHash !== hashCode(String(code))) {
    await PasswordReset.updateOne({ email }, { $inc: { attempts: 1 } });
    throw new AppError("Invalid or expired code", 400);
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  record.codeHash = undefined;
  record.resetTokenHash = hashCode(resetToken);
  record.expiresAt = new Date(Date.now() + env.smtp.codeExpiredIn * 60 * 1000);
  await record.save();

  return resetToken;
};

// reset password
const resetPassword = async ({ email: rawEmail, resetToken, newPassword }) => {
  const email = normalizeEmail(rawEmail);

  requireFields({ email, resetToken, newPassword });

  checkPasswordLength(newPassword, "newPassword");

  const record = await PasswordReset.findOne({ email });
  if (
    !record ||
    !resetToken ||
    !record.resetTokenHash ||
    record.expiresAt < Date.now() ||
    record.resetTokenHash !== hashCode(String(resetToken))
  ) {
    throw new AppError("Reset session expired. Please try again", 400);
  }

  const user = await User.findOne({ email });
  if (!user) throw new AppError("User not found", 404);

  user.password = await hashPassword(newPassword);
  await user.save();
  await PasswordReset.deleteOne({ email });
};

// send email verificaton
const sendEmailVerificationService = async (user) => {
  if (user.isVerified) {
    throw new AppError("Email is already verified", 400);
  }

  const code = crypto.randomInt(100000, 1000000).toString();
  await EmailVerify.findOneAndUpdate(
    { email: user.email },
    {
      $set: {
        codeHash: hashCode(code),
        attempts: 0,
        expiresAt: new Date(Date.now() + env.smtp.codeExpiredIn * 60 * 1000),
      },
    },
    { upsert: true },
  );

  // Load HTML template
  const html = await getVerifyEmailTemplate({
    name: user.name,
    code,
    expired: env.smtp.codeExpiredIn,
  });

  // Send email
  await sendEmail({
    to: user.email,
    subject: "Verify Your Email",
    html,
  });
};

// verify email code
const verifyEmailCode = async ({ email, code }) => {
  requireFields({ code });
  const record = await EmailVerify.findOne({ email });

  if (!record || !record.codeHash || record.expiresAt < Date.now()) {
    throw new AppError("Invalid or expired code", 400);
  }
  if (record.attempts >= 5) {
    throw new AppError("Too many attempts. Request a new code", 429);
  }
  if (record.codeHash !== hashCode(String(code))) {
    await EmailVerify.updateOne({ email }, { $inc: { attempts: 1 } });
    throw new AppError("Invalid or expired code", 400);
  }

  const user = await User.findOneAndUpdate(
    { email },
    { $set: { isVerified: true } },
    { new: true },
  );
  if (!user) {
    throw new AppError("User not found", 404);
  }

  await EmailVerify.deleteOne({ email });

  return user;
};

export {
  sendEmailVerificationService,
  verifyEmailCode,
  googleAuthService,
  registerUser,
  getUserResponse,
  loginUser,
  sendResetCode,
  verifyResetCode,
  resetPassword,
  updatedUser,
};
