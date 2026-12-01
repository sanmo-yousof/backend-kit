import { getIO } from "../config/socet.js";
import Notification from "../models/notification.model.js";
import AppError from "../utils/AppError.js";

const createNotificationService = async ({ title, message, type }) => {
  const notification = await Notification.create({
    title,
    message,
    type,
  });

  getIO().emit("newNotification", notification);
  return notification;
};

const getNotificationsService = async () => {
    const [notifications,unreadCount] = await Promise.all([
        Notification.find().sort({createdAt:-1}),
        Notification.countDocuments({isRead:false})
    ]);

    return {notifications,unreadCount};
};

const markReadNotificationService = async (notificationId) => {
    const isExisting = await Notification.findById(notificationId);
    if(!isExisting){
      throw new AppError("Notification not found",404);
    }
    if(isExisting.isRead) {
      throw new AppError("Notification already marked as read",400);
    }

     isExisting.isRead = true;
     await isExisting.save();
    return;
}

export  { createNotificationService, getNotificationsService,markReadNotificationService };
