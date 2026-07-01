const Feedback = require("../models/Feedback");
const Complaint = require("../models/Complaint");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const detectSentiment = require("../utils/sentiment");
const { ROLES, COMPLAINT_STATUS, SENTIMENT } = require("../utils/constants");

const createFeedback = asyncHandler(async (req, res) => {
  const { complaintId, rating, comment = "" } = req.body;

  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    throw new ApiError(404, "Complaint not found.");
  }

  if (complaint.userId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You can only submit feedback for your own complaint.");
  }

  if (![COMPLAINT_STATUS.RESOLVED, COMPLAINT_STATUS.CLOSED].includes(complaint.status)) {
    throw new ApiError(400, "Feedback can only be submitted after resolution.");
  }

  const existingFeedback = await Feedback.findOne({ complaintId });
  if (existingFeedback) {
    throw new ApiError(409, "Feedback has already been submitted for this complaint.");
  }

  let sentiment = detectSentiment(comment);
  if (!comment) {
    if (rating >= 4) sentiment = SENTIMENT.POSITIVE;
    else if (rating <= 2) sentiment = SENTIMENT.NEGATIVE;
    else sentiment = SENTIMENT.NEUTRAL;
  }

  const feedback = await Feedback.create({
    complaintId,
    userId: req.user._id,
    rating,
    comment,
    sentiment
  });

  res.status(201).json({
    success: true,
    message: "Feedback submitted successfully.",
    feedback
  });
});

const getFeedback = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === ROLES.HOD) {
    const departmentId = req.user.department?._id || req.user.department;
    const complaints = await Complaint.find({ department: departmentId }).select("_id");
    filter.complaintId = { $in: complaints.map((complaint) => complaint._id) };
  }

  const feedbackList = await Feedback.find(filter)
    .populate("userId", "name email role")
    .populate({
      path: "complaintId",
      populate: { path: "department", select: "name" }
    })
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    feedback: feedbackList
  });
});

const getFeedbackByComplaint = asyncHandler(async (req, res) => {
  const feedback = await Feedback.findOne({ complaintId: req.params.complaintId })
    .populate("userId", "name email")
    .populate("complaintId");

  if (!feedback) {
    throw new ApiError(404, "Feedback not found.");
  }

  res.status(200).json({
    success: true,
    feedback
  });
});

module.exports = {
  createFeedback,
  getFeedback,
  getFeedbackByComplaint
};
