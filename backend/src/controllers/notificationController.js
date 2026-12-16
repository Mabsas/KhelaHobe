import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
} from "../services/notificationService.js";

const getNotificationsController = async (req, res, next) => {
  try {
    const result = await getUserNotifications(req.user.userId);

    return res.status(200).json({
      success: true,
      message: "Notifications retrieved successfully",
      data: result.notifications,
      unreadCount: result.unreadCount
    });
  } catch (error) {
    next(error);
  }
};

const markNotificationAsReadController = async (req, res, next) => {
  try {
    const notificationId = Number(req.params.notificationId);

    if (!Number.isSafeInteger(notificationId) || notificationId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID"
      });
    }

    const notification = await markNotificationAsRead({
      userId: req.user.userId,
      notificationId
    });

    return res.status(200).json({
      success: true,
      message: "Notification marked as read",
      data: notification
    });
  } catch (error) {
    next(error);
  }
};

const markAllNotificationsAsReadController = async (req, res, next) => {
  try {
    const result = await markAllNotificationsAsRead(req.user.userId);

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read",
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export {
  getNotificationsController,
  markNotificationAsReadController,
  markAllNotificationsAsReadController
};
