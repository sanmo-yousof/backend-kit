import { getNotificationsService, markReadNotificationService } from "../service/notification.service.js";
import { successResponse } from "../utils/response.js";


const getNotifications = async (req, res) => {
    const notifications = await getNotificationsService();
    return successResponse(res,{
        statusCode:200,
        message:"Notifications fetched successfully",
        data:notifications
    })    
};

const markReadNotification = async (req,res) => {
    const {notificationId} = req.params;
    await markReadNotificationService(notificationId);
    return successResponse(res,{
        statusCode:200,
        message:"Notification marked as read successfully!"
    })
}

export {getNotifications, markReadNotification};