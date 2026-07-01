const User = require("../models/User");
const Notification = require("../models/Notification");
const { ROLES } = require("../utils/constants");

const createNotification = async ({
  userId,
  title,
  message,
  type,
  relatedComplaintId = null
}) => {
  return Notification.create({
    userId,
    title,
    message,
    type,
    relatedComplaintId
  });
};

const notifyUsers = async ({ userIds, title, message, type, relatedComplaintId = null }) => {
  const uniqueIds = [...new Set(userIds.filter(Boolean).map((id) => id.toString()))];

  if (!uniqueIds.length) {
    return [];
  }

  return Notification.insertMany(
    uniqueIds.map((userId) => ({
      userId,
      title,
      message,
      type,
      relatedComplaintId
    }))
  );
};

const notifyAdmins = async ({ title, message, type, relatedComplaintId = null }) => {
  const admins = await User.find({
    role: { $in: [ROLES.ADMIN] },
    isActive: true
  }).select("_id");

  return notifyUsers({
    userIds: admins.map((user) => user._id),
    title,
    message,
    type,
    relatedComplaintId
  });
};

module.exports = {
  createNotification,
  notifyUsers,
  notifyAdmins
};
