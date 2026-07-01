const asyncHandler = require("../utils/asyncHandler");
const {
  getOverviewAnalytics,
  getDepartmentAnalytics,
  getMonthlyAnalytics,
  getFeedbackAnalytics
} = require("../services/analytics.service");
const { ROLES } = require("../utils/constants");

const getDepartmentScope = (user) =>
  user.role === ROLES.HOD ? user.department?._id || user.department : null;

const overview = asyncHandler(async (req, res) => {
  const data = await getOverviewAnalytics(getDepartmentScope(req.user));

  res.status(200).json({
    success: true,
    analytics: data
  });
});

const departments = asyncHandler(async (req, res) => {
  const data = await getDepartmentAnalytics(getDepartmentScope(req.user));

  res.status(200).json({
    success: true,
    analytics: data
  });
});

const monthly = asyncHandler(async (req, res) => {
  const data = await getMonthlyAnalytics(getDepartmentScope(req.user));

  res.status(200).json({
    success: true,
    analytics: data
  });
});

const feedback = asyncHandler(async (req, res) => {
  const data = await getFeedbackAnalytics(getDepartmentScope(req.user));

  res.status(200).json({
    success: true,
    analytics: data
  });
});

module.exports = {
  overview,
  departments,
  monthly,
  feedback
};
