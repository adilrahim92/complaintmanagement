const Department = require("../models/Department");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { ROLES } = require("../utils/constants");

const createDepartment = asyncHandler(async (req, res) => {
  const existingDepartment = await Department.findOne({ name: req.body.name });
  if (existingDepartment) {
    throw new ApiError(409, "Department with this name already exists.");
  }

  if (req.body.hodId) {
    const hod = await User.findById(req.body.hodId);
    if (!hod || hod.role !== ROLES.HOD) {
      throw new ApiError(400, "hodId must belong to an HOD user.");
    }
  }

  const department = await Department.create(req.body);

  res.status(201).json({
    success: true,
    message: "Department created successfully.",
    department
  });
});

const getDepartments = asyncHandler(async (req, res) => {
  const departments = await Department.find().populate("hodId", "name email").sort({ name: 1 });

  res.status(200).json({
    success: true,
    departments
  });
});

const getDepartmentById = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id).populate("hodId", "name email");

  if (!department) {
    throw new ApiError(404, "Department not found.");
  }

  res.status(200).json({
    success: true,
    department
  });
});

const updateDepartment = asyncHandler(async (req, res) => {
  if (req.body.hodId) {
    const hod = await User.findById(req.body.hodId);
    if (!hod || hod.role !== ROLES.HOD) {
      throw new ApiError(400, "hodId must belong to an HOD user.");
    }
  }

  const department = await Department.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  if (!department) {
    throw new ApiError(404, "Department not found.");
  }

  res.status(200).json({
    success: true,
    message: "Department updated successfully.",
    department
  });
});

const deleteDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findByIdAndDelete(req.params.id);

  if (!department) {
    throw new ApiError(404, "Department not found.");
  }

  res.status(200).json({
    success: true,
    message: "Department deleted successfully."
  });
});

module.exports = {
  createDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment
};
