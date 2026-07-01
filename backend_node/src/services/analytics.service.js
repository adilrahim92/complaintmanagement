const mongoose = require("mongoose");
const Complaint = require("../models/Complaint");
const Feedback = require("../models/Feedback");
const { COMPLAINT_STATUS } = require("../utils/constants");

const buildDepartmentMatch = (departmentId) =>
  departmentId ? { department: new mongoose.Types.ObjectId(departmentId) } : {};

const getOverviewAnalytics = async (departmentId = null) => {
  const match = buildDepartmentMatch(departmentId);
  const [totals, categoryStats, resolutionData] = await Promise.all([
    Complaint.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalComplaints: { $sum: 1 },
          pending: {
            $sum: {
              $cond: [{ $eq: ["$status", COMPLAINT_STATUS.PENDING] }, 1, 0]
            }
          },
          assigned: {
            $sum: {
              $cond: [{ $eq: ["$status", COMPLAINT_STATUS.ASSIGNED] }, 1, 0]
            }
          },
          inProgress: {
            $sum: {
              $cond: [{ $eq: ["$status", COMPLAINT_STATUS.IN_PROGRESS] }, 1, 0]
            }
          },
          resolved: {
            $sum: {
              $cond: [{ $eq: ["$status", COMPLAINT_STATUS.RESOLVED] }, 1, 0]
            }
          },
          closed: {
            $sum: {
              $cond: [{ $eq: ["$status", COMPLAINT_STATUS.CLOSED] }, 1, 0]
            }
          }
        }
      }
    ]),
    Complaint.aggregate([
      { $match: match },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    Complaint.aggregate([
      {
        $match: {
          ...match,
          resolvedAt: { $ne: null }
        }
      },
      {
        $project: {
          resolutionHours: {
            $divide: [{ $subtract: ["$resolvedAt", "$createdAt"] }, 1000 * 60 * 60]
          }
        }
      },
      {
        $group: {
          _id: null,
          averageResolutionHours: { $avg: "$resolutionHours" }
        }
      }
    ])
  ]);

  return {
    ...(totals[0] || {
      totalComplaints: 0,
      pending: 0,
      assigned: 0,
      inProgress: 0,
      resolved: 0,
      closed: 0
    }),
    averageResolutionHours: Number(resolutionData[0]?.averageResolutionHours || 0).toFixed(2),
    complaintsPerCategory: categoryStats
  };
};

const getDepartmentAnalytics = async (departmentId = null) => {
  const match = buildDepartmentMatch(departmentId);

  return Complaint.aggregate([
    { $match: match },
    {
      $lookup: {
        from: "departments",
        localField: "department",
        foreignField: "_id",
        as: "department"
      }
    },
    { $unwind: { path: "$department", preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: "$department.name",
        totalComplaints: { $sum: 1 },
        resolved: {
          $sum: {
            $cond: [{ $in: ["$status", [COMPLAINT_STATUS.RESOLVED, COMPLAINT_STATUS.CLOSED]] }, 1, 0]
          }
        },
        pending: {
          $sum: {
            $cond: [
              { $in: ["$status", [COMPLAINT_STATUS.PENDING, COMPLAINT_STATUS.ASSIGNED, COMPLAINT_STATUS.IN_PROGRESS]] },
              1,
              0
            ]
          }
        }
      }
    },
    { $sort: { totalComplaints: -1 } }
  ]);
};

const getMonthlyAnalytics = async (departmentId = null) => {
  const match = buildDepartmentMatch(departmentId);

  return Complaint.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } }
  ]);
};

const getFeedbackAnalytics = async (departmentId = null) => {
  const feedbackMatch = {};

  if (departmentId) {
    feedbackMatch["complaint.department"] = new mongoose.Types.ObjectId(departmentId);
  }

  const [sentimentSummary, ratingsSummary] = await Promise.all([
    Feedback.aggregate([
      {
        $lookup: {
          from: "complaints",
          localField: "complaintId",
          foreignField: "_id",
          as: "complaint"
        }
      },
      { $unwind: "$complaint" },
      { $match: feedbackMatch },
      { $group: { _id: "$sentiment", count: { $sum: 1 } } }
    ]),
    Feedback.aggregate([
      {
        $lookup: {
          from: "complaints",
          localField: "complaintId",
          foreignField: "_id",
          as: "complaint"
        }
      },
      { $unwind: "$complaint" },
      { $match: feedbackMatch },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalFeedback: { $sum: 1 }
        }
      }
    ])
  ]);

  return {
    sentimentSummary,
    ratingsSummary: ratingsSummary[0] || {
      averageRating: 0,
      totalFeedback: 0
    }
  };
};

module.exports = {
  getOverviewAnalytics,
  getDepartmentAnalytics,
  getMonthlyAnalytics,
  getFeedbackAnalytics
};
