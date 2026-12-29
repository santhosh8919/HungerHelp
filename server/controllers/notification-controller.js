const Notification = require("../models/notification-model");

const listMine = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipient: req.user.userId })
      .populate("donation", "foodType status pickupDate")
      .sort({ createdAt: -1 })
      .limit(25);
    const unreadCount = notifications.filter((notification) => !notification.readAt).length;
    return res.status(200).json({ notifications, unreadCount });
  } catch (error) {
    return next(error);
  }
};

const markRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.userId },
      { $set: { readAt: new Date() } },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found." });
    }
    return res.status(200).json(notification);
  } catch (error) {
    return next(error);
  }
};

module.exports = { listMine, markRead };
