import { Router } from "express";
import { forgotPassword, googleAuth, login, logout, profile, register, resetPasswordController, updateProfile, verifyCode, sendEmailVerification, verifyEmail } from "../controllers/auth.controller.js";
import asyncHandler from "../utils/asyncHandler.js";
import authMiddleware from "../middlewares/auth.middleware.js";

import limiter from "../middlewares/rateLimiter.middleware.js";
import passport from "passport";
import env from "../config/env.js";


const router = Router();


const googleLogin = passport.authenticate("google", {
        scope: ["email", "profile"],
        prompt:"select_account",
        session: false,
});

const googleCallback = [
    passport.authenticate("google", {
        session:false,
        failureRedirect:`${env.frontendURL}/login?error=google`
    }),
    googleAuth,
];

router.get(["/google", "/auth/google"], googleLogin);
router.get(["/google/callback", "/auth/google/callback"], googleCallback);

router.post("/register",limiter(15,10),asyncHandler(register));
router.post("/login",limiter(15,10), asyncHandler(login));
router.post("/logout",asyncHandler(logout));

router.post("/forgot-password",limiter(15,5) , asyncHandler(forgotPassword));
router.post("/verify-code",limiter(15,10), asyncHandler(verifyCode));
router.post("/reset-password",limiter(15,10), asyncHandler(resetPasswordController));

router.post("/send-email-verification",limiter(1,5),asyncHandler(authMiddleware()),asyncHandler(sendEmailVerification))
router.post("/verify-email",limiter(1,5),asyncHandler(authMiddleware()),asyncHandler(verifyEmail))

router.get("/profile", asyncHandler(authMiddleware()), asyncHandler(profile));
router.patch("/profile/:id", asyncHandler(authMiddleware()), asyncHandler(updateProfile));




export default router;