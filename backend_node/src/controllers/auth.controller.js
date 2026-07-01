const User = require("../models/User");
const Department = require("../models/Department");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const generateToken = require("../utils/generateToken");
const { ROLES } = require("../utils/constants");

const DEFAULT_EMAIL_DOMAIN = "iqra.edu.pk";

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  rollNumberOrEmployeeId: user.rollNumberOrEmployeeId,
  role: user.role,
  department: user.department,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});

const validateUniversityEmail = (email) => {
  const allowedDomain = (process.env.ALLOWED_EMAIL_DOMAIN || DEFAULT_EMAIL_DOMAIN).toLowerCase();
  return email.toLowerCase().endsWith(`@${allowedDomain}`);
};

const register = asyncHandler(async (req, res) => {
  const { name, email, rollNumberOrEmployeeId, password, role, department } = req.body;

  if (!validateUniversityEmail(email)) {
    throw new ApiError(
      400,
      "Please use IQRA University email."
    );
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, "User already exists with this email.");
  }

  let linkedDepartment = null;
  if (department) {
    linkedDepartment = await Department.findById(department);
    if (!linkedDepartment) {
      throw new ApiError(404, "Selected department was not found.");
    }
  }

  if ([ROLES.DEPARTMENT_STAFF, ROLES.HOD].includes(role) && !linkedDepartment) {
    throw new ApiError(400, "Department staff and HOD users must have a department.");
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    rollNumberOrEmployeeId,
    password,
    role,
    department: linkedDepartment?._id || null
  });

  const populatedUser = await User.findById(user._id).populate("department", "name");

  res.status(201).json({
    success: true,
    message: "Registration successful.",
    token: generateToken(user._id),
    user: sanitizeUser(populatedUser)
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!validateUniversityEmail(email)) {
    throw new ApiError(400, "Please use IQRA University email.");
  }

  const user = await User.findOne({ email: email.toLowerCase() })
    .select("+password")
    .populate("department", "name");

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Email or password is incorrect.");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account has been deactivated.");
  }

  res.status(200).json({
    success: true,
    message: "Login successful.",
    token: generateToken(user._id),
    user: sanitizeUser(user)
  });
});

const me = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: sanitizeUser(req.user)
  });
});

module.exports = {
  register,
  login,
  me
};
