import { Router } from "express";
import { forgotPassword, login, logout, profile, register, resetPasswordController, updateProfile, verifyCode } from "../controllers/auth.controller.js";
import asyncHandler from "../utils/asyncHandler.js";
import authMiddleware from "../middlewares/auth.middleware.js";

import limiter from "../middlewares/rateLimiter.middleware.js";


const router = Router();

router.post("/register",limiter(15,10),asyncHandler(register));
router.post("/login",limiter(15,10), asyncHandler(login));
router.post("/logout",asyncHandler(logout));

router.post("/forgot-password",limiter(15,5) , asyncHandler(forgotPassword));
router.post("/verify-code",limiter(15,10), asyncHandler(verifyCode));
router.post("/reset-password",limiter(15,10), asyncHandler(resetPasswordController));

router.get("/profile", asyncHandler(authMiddleware()), asyncHandler(profile));
router.patch("/profile/:id", asyncHandler(authMiddleware()), asyncHandler(updateProfile));




export default router;