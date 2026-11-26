import AppError from "../AppError.js";

export const checkPasswordLength = (password, field = "password") => {
  if (password.length < 6) {
    throw new AppError("Validation failed", 400, {
      [field]: "Password must be at least 6 characters",
    });
  }
};