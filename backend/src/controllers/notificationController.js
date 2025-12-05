import Notification from "../models/Notification.js";
import { getIO } from "../socket/socketHandler.js";

// Get user notifications
export const getNotifications = async (req, res) => {
  try {
    const userId = req.user._id;
    const notifications = await Notification.find({ user: userId })
      .populate("relatedUser", "name profilePicture")
      .populate("relatedMatch")
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark notification as read
export const markAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user._id;

    const notification = await Notification.findOne({
      _id: notificationId,
      user: userId,
    });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    notification.read = true;
    await notification.save();

    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark all as read
export const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user._id;
    await Notification.updateMany({ user: userId, read: false }, { read: true });

    res.json({ message: "All notifications marked as read" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create notification (helper function)
export const createNotification = async (userId, type, title, message, relatedUser = null, relatedMatch = null) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      relatedUser,
      relatedMatch,
    });

    // Emit via socket
    const io = getIO();
    io.to(`user:${userId}`).emit("new-notification", notification);

    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
    return null;
  }
};

