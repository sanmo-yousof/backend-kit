import { Router } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import { getNotifications, markReadNotification } from "../controllers/notification.controller.js";


const router = Router();

router.get("/notifications", asyncHandler(authMiddleware("admin")), asyncHandler(getNotifications));
router.patch("/notifications/:notificationId",asyncHandler(authMiddleware("admin")),asyncHandler(markReadNotification))

export default router;