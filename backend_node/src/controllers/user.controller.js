const User = require("../models/User");
const Department = require("../models/Department");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { ROLES } = require("../utils/constants");

const canAccessUser = (currentUser, targetUserId) =>
  currentUser.role === ROLES.ADMIN || currentUser._id.toString() === targetUserId.toString();

const getUsers = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.role) {
    filter.role = req.query.role;
  }

  if (req.query.department) {
    filter.department = req.query.department;
  }

  const users = await User.find(filter)
    .select("-password")
    .populate("department", "name")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    users
  });
});

const getUserById = asyncHandler(async (req, res) => {
  if (!canAccessUser(req.user, req.params.id)) {
    throw new ApiError(403, "You do not have permission to view this user.");
  }

  const user = await User.findById(req.params.id).select("-password").populate("department", "name");

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  res.status(200).json({
    success: true,
    user
  });
});

const updateUser = asyncHandler(async (req, res) => {
  if (!canAccessUser(req.user, req.params.id)) {
    throw new ApiError(403, "You do not have permission to update this user.");
  }

  const user = await User.findById(req.params.id).select("+password");
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  const isAdmin = req.user.role === ROLES.ADMIN;

  if (!isAdmin && (req.body.role || req.body.isActive !== undefined)) {
    throw new ApiError(403, "Only admins can update role or active status.");
  }

  if (req.body.department) {
    const department = await Department.findById(req.body.department);
    if (!department) {
      throw new ApiError(404, "Department not found.");
    }
  }

  const allowedFields = ["name", "email", "rollNumberOrEmployeeId", "password", "department"];
  if (isAdmin) {
    allowedFields.push("role", "isActive");
  }

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      user[field] = req.body[field];
    }
  });

  await user.save();
  const updatedUser = await User.findById(user._id).select("-password").populate("department", "name");

  res.status(200).json({
    success: true,
    message: "User updated successfully.",
    user: updatedUser
  });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  user.isActive = req.body.isActive;
  await user.save();

  res.status(200).json({
    success: true,
    message: "User status updated successfully.",
    user
  });
});

module.exports = {
  getUsers,
  getUserById,
  updateUser,
  updateUserStatus
};
