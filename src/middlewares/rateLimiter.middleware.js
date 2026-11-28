import rateLimit from "express-rate-limit";
import env from "../config/env.js";
import AppError from "../utils/AppError.js";

const isProduction = env.nodeEnv === "production";

const limiter = (minutes = 1, maxRequests = 10) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    max: isProduction ? maxRequests : 1000,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new AppError("Too many requests. Please try again later.", 429));
    },
  });

export default limiter;
