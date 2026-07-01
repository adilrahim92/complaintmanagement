const Complaint = require("../models/Complaint");
const Department = require("../models/Department");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/apiError");
const { analyzeComplaint } = require("../services/complaintAnalyzer.service");
const { notifyUsers, notifyAdmins } = require("../services/notification.service");
const { ROLES, COMPLAINT_STATUS } = require("../utils/constants");

const complaintPopulate = [
  { path: "userId", select: "name email role" },
  { path: "department", select: "name description" },
  { path: "assignedTo", select: "name email role" },
  { path: "updates.updatedBy", select: "name role" },
  { path: "resolutionRequest.requestedBy", select: "name email role" },
  { path: "resolutionRequest.reviewedBy", select: "name email role" }
];

const canManageDepartmentComplaint = (complaint, user) => {
  if (user.role === ROLES.ADMIN) {
    return true;
  }

  const complaintDepartmentId = complaint.department?._id || complaint.department;
  const requesterDepartmentId = user.department?._id || user.department;

  return complaintDepartmentId?.toString() === requesterDepartmentId?.toString();
};

const normalizeId = (value) => value?._id || value;

const canReviewResolutionRequest = (complaint, user) => {
  if (user.role === ROLES.ADMIN) {
    return true;
  }

  return user.role === ROLES.HOD && canManageDepartmentComplaint(complaint, user);
};

const getScopeFilter = (user) => {
  if (user.role === ROLES.ADMIN) {
    return {};
  }

  if ([ROLES.DEPARTMENT_STAFF, ROLES.HOD].includes(user.role)) {
    return { department: user.department?._id || user.department };
  }

  return { userId: user._id };
};

const ensureComplaintAccess = (complaint, user) => {
  if (user.role === ROLES.ADMIN) {
    return true;
  }

  if ([ROLES.DEPARTMENT_STAFF, ROLES.HOD].includes(user.role)) {
    return complaint.department && complaint.department._id.toString() === (user.department?._id || user.department).toString();
  }

  return complaint.userId._id.toString() === user._id.toString();
};

const createComplaint = asyncHandler(async (req, res) => {
  const { title, description, location, category, department: manualDepartmentId } = req.body;
  const analysis = await analyzeComplaint({
    title,
    description,
    manualCategory: category
  });
  let selectedDepartment = analysis.department || null;

  if (manualDepartmentId) {
    selectedDepartment = await Department.findById(manualDepartmentId);
    if (!selectedDepartment) {
      throw new ApiError(404, "Selected department not found.");
    }
  }

  const imageUrl = req.file ? `/uploads/${req.file.filename}` : "";
  const initialUpdates = [
    {
      status: COMPLAINT_STATUS.PENDING,
      message: "Complaint submitted successfully.",
      updatedBy: req.user._id
    }
  ];

  let status = COMPLAINT_STATUS.PENDING;

  if (selectedDepartment) {
    status = COMPLAINT_STATUS.ASSIGNED;
    initialUpdates.push({
      status: COMPLAINT_STATUS.ASSIGNED,
      message: manualDepartmentId
        ? `Complaint manually routed to ${selectedDepartment.name}.`
        : `Complaint auto-routed to ${selectedDepartment.name}.`,
      updatedBy: req.user._id
    });
  }

  const complaint = await Complaint.create({
    userId: req.user._id,
    title,
    description,
    location,
    imageUrl,
    department: selectedDepartment?._id || null,
    category: analysis.category,
    priority: analysis.priority,
    status,
    updates: initialUpdates
  });

  if (selectedDepartment) {
    const departmentUsers = await User.find({
      department: selectedDepartment._id,
      role: { $in: [ROLES.DEPARTMENT_STAFF, ROLES.HOD] },
      isActive: true
    }).select("_id");

    await notifyUsers({
      userIds: departmentUsers.map((user) => user._id),
      title: "New complaint assigned",
      message: `${title} has been routed to your department.`,
      type: "complaint_assigned",
      relatedComplaintId: complaint._id
    });
  }

  await Promise.all([
    notifyUsers({
      userIds: [req.user._id],
      title: "Complaint submitted",
      message: "Your complaint has been submitted successfully.",
      type: "complaint_submitted",
      relatedComplaintId: complaint._id
    }),
    notifyAdmins({
      title: "New complaint submitted",
      message: `${req.user.name} submitted a new complaint.`,
      type: "complaint_submitted",
      relatedComplaintId: complaint._id
    })
  ]);

  const createdComplaint = await Complaint.findById(complaint._id).populate(complaintPopulate);

  res.status(201).json({
    success: true,
    message: "Complaint created successfully.",
    complaint: createdComplaint
  });
});

const getComplaints = asyncHandler(async (req, res) => {
  const complaints = await Complaint.find(getScopeFilter(req.user))
    .populate(complaintPopulate)
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    complaints
  });
});

const getMyComplaints = asyncHandler(async (req, res) => {
  const complaints = await Complaint.find({ userId: req.user._id })
    .populate(complaintPopulate)
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    complaints
  });
});

const getComplaintById = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id).populate(complaintPopulate);

  if (!complaint) {
    throw new ApiError(404, "Complaint not found.");
  }

  if (!ensureComplaintAccess(complaint, req.user)) {
    throw new ApiError(403, "You do not have access to this complaint.");
  }

  res.status(200).json({
    success: true,
    complaint
  });
});

const updateComplaintStatus = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id).populate("userId department assignedTo");

  if (!complaint) {
    throw new ApiError(404, "Complaint not found.");
  }

  if (!canManageDepartmentComplaint(complaint, req.user)) {
    throw new ApiError(403, "You can only update complaints in your department.");
  }

  const { status, message } = req.body;

  if (
    req.user.role !== ROLES.ADMIN &&
    [COMPLAINT_STATUS.RESOLVED, COMPLAINT_STATUS.CLOSED].includes(status)
  ) {
    throw new ApiError(
      403,
      "Department staff and HOD cannot directly resolve or close complaints. Send a resolution request for admin approval."
    );
  }

  complaint.status = status;
  if ([COMPLAINT_STATUS.RESOLVED, COMPLAINT_STATUS.CLOSED].includes(status) && !complaint.resolvedAt) {
    complaint.resolvedAt = new Date();
  }

  if ([COMPLAINT_STATUS.RESOLVED, COMPLAINT_STATUS.CLOSED].includes(status)) {
    complaint.resolutionRequest = {
      ...complaint.resolutionRequest,
      status: "Approved",
      reviewedBy: req.user._id,
      reviewedAt: new Date(),
      reviewMessage: message || `Complaint ${status.toLowerCase()} by admin.`
    };
  }

  complaint.updates.push({
    status,
    message: message || `Complaint status changed to ${status}.`,
    updatedBy: req.user._id
  });

  await complaint.save();

  await notifyUsers({
    userIds: [complaint.userId._id, complaint.assignedTo?._id].filter(Boolean),
    title: "Complaint status updated",
    message: `${complaint.title} is now ${status}.`,
    type: `complaint_${status.toLowerCase().replace(/\s+/g, "_")}`,
    relatedComplaintId: complaint._id
  });

  const updatedComplaint = await Complaint.findById(complaint._id).populate(complaintPopulate);

  res.status(200).json({
    success: true,
    message: "Complaint status updated successfully.",
    complaint: updatedComplaint
  });
});

const requestResolveComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id).populate("userId department assignedTo");

  if (!complaint) {
    throw new ApiError(404, "Complaint not found.");
  }

  if (!canManageDepartmentComplaint(complaint, req.user)) {
    throw new ApiError(403, "You can only request resolution for complaints in your department.");
  }

  if (req.user.role === ROLES.ADMIN) {
    throw new ApiError(400, "Admins can approve complaints directly and do not need to request resolution.");
  }

  if ([COMPLAINT_STATUS.RESOLVED, COMPLAINT_STATUS.CLOSED].includes(complaint.status)) {
    throw new ApiError(400, "This complaint has already been resolved or closed.");
  }

  if (complaint.resolutionRequest?.status === "Pending") {
    throw new ApiError(409, "A resolution request is already pending for this complaint.");
  }

  complaint.resolutionRequest = {
    status: "Pending",
    message: req.body.message || "Requesting admin approval to mark this complaint as resolved.",
    requestedBy: req.user._id,
    requestedAt: new Date(),
    reviewedBy: null,
    reviewedAt: null,
    reviewMessage: ""
  };

  complaint.updates.push({
    status: complaint.status,
    message: `Resolution request submitted by ${req.user.name}.`,
    updatedBy: req.user._id
  });

  await complaint.save();

  const hodUsers = await User.find({
    department: normalizeId(complaint.department),
    role: ROLES.HOD,
    isActive: true
  }).select("_id");

  await Promise.all([
    notifyAdmins({
      title: "Complaint resolution approval needed",
      message: `${complaint.title} is waiting for admin approval to be marked resolved.`,
      type: "complaint_resolution_requested",
      relatedComplaintId: complaint._id
    }),
    notifyUsers({
      userIds: hodUsers.map((item) => item._id),
      title: "Resolution request in your department",
      message: `${complaint.title} is waiting for approval from HOD/Admin.`,
      type: "complaint_resolution_requested",
      relatedComplaintId: complaint._id
    }),
    notifyUsers({
      userIds: [complaint.userId._id],
      title: "Complaint update",
      message: "Your complaint is under final review for resolution approval.",
      type: "complaint_resolution_requested",
      relatedComplaintId: complaint._id
    })
  ]);

  const updatedComplaint = await Complaint.findById(complaint._id).populate(complaintPopulate);

  res.status(200).json({
    success: true,
    message: "Resolution request sent to admin successfully.",
    complaint: updatedComplaint
  });
});

const approveResolveComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id).populate("userId department assignedTo");

  if (!complaint) {
    throw new ApiError(404, "Complaint not found.");
  }

  if (!canReviewResolutionRequest(complaint, req.user)) {
    throw new ApiError(403, "You do not have permission to approve this resolution request.");
  }

  if (complaint.resolutionRequest?.status !== "Pending") {
    throw new ApiError(400, "There is no pending resolution request for this complaint.");
  }

  complaint.status = COMPLAINT_STATUS.RESOLVED;
  complaint.resolvedAt = new Date();
  complaint.resolutionRequest = {
    ...complaint.resolutionRequest,
    status: "Approved",
    reviewedBy: req.user._id,
    reviewedAt: new Date(),
    reviewMessage: req.body.message || "Resolution request approved by admin."
  };
  complaint.updates.push({
    status: COMPLAINT_STATUS.RESOLVED,
    message: req.body.message || "Complaint resolved after admin approval.",
    updatedBy: req.user._id
  });

  await complaint.save();

  await notifyUsers({
    userIds: [
      normalizeId(complaint.userId),
      normalizeId(complaint.assignedTo),
      normalizeId(complaint.resolutionRequest.requestedBy)
    ].filter(Boolean),
    title: "Complaint resolved",
    message: `${complaint.title} has been approved and marked as resolved.`,
    type: "complaint_resolved",
    relatedComplaintId: complaint._id
  });

  const updatedComplaint = await Complaint.findById(complaint._id).populate(complaintPopulate);

  res.status(200).json({
    success: true,
    message: "Resolution request approved successfully.",
    complaint: updatedComplaint
  });
});

const rejectResolveComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id).populate("userId department assignedTo");

  if (!complaint) {
    throw new ApiError(404, "Complaint not found.");
  }

  if (!canReviewResolutionRequest(complaint, req.user)) {
    throw new ApiError(403, "You do not have permission to reject this resolution request.");
  }

  if (complaint.resolutionRequest?.status !== "Pending") {
    throw new ApiError(400, "There is no pending resolution request for this complaint.");
  }

  complaint.resolutionRequest = {
    ...complaint.resolutionRequest,
    status: "Rejected",
    reviewedBy: req.user._id,
    reviewedAt: new Date(),
    reviewMessage: req.body.message || "Resolution request rejected by admin."
  };
  complaint.updates.push({
    status: complaint.status,
    message: req.body.message || "Admin rejected the resolution request and asked for more work.",
    updatedBy: req.user._id
  });

  await complaint.save();

  await notifyUsers({
    userIds: [normalizeId(complaint.assignedTo), normalizeId(complaint.resolutionRequest.requestedBy)].filter(Boolean),
    title: "Resolution request rejected",
    message: `${complaint.title} needs more work before it can be resolved.`,
    type: "complaint_resolution_rejected",
    relatedComplaintId: complaint._id
  });

  const updatedComplaint = await Complaint.findById(complaint._id).populate(complaintPopulate);

  res.status(200).json({
    success: true,
    message: "Resolution request rejected successfully.",
    complaint: updatedComplaint
  });
});

const assignComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    throw new ApiError(404, "Complaint not found.");
  }

  let department = complaint.department;

  if (req.body.department) {
    const departmentRecord = await Department.findById(req.body.department);
    if (!departmentRecord) {
      throw new ApiError(404, "Department not found.");
    }
    department = departmentRecord._id;
  }

  let assignee = null;
  if (req.body.assignedTo) {
    assignee = await User.findById(req.body.assignedTo);
    if (!assignee) {
      throw new ApiError(404, "Assigned user not found.");
    }
  }

  complaint.department = department || null;
  complaint.assignedTo = assignee?._id || null;
  complaint.status = COMPLAINT_STATUS.ASSIGNED;
  complaint.updates.push({
    status: COMPLAINT_STATUS.ASSIGNED,
    message: req.body.message || "Complaint assigned successfully.",
    updatedBy: req.user._id
  });
  await complaint.save();

  await notifyUsers({
    userIds: [complaint.userId, assignee?._id].filter(Boolean),
    title: "Complaint assigned",
    message: `${complaint.title} has been assigned.`,
    type: "complaint_assigned",
    relatedComplaintId: complaint._id
  });

  const updatedComplaint = await Complaint.findById(complaint._id).populate(complaintPopulate);

  res.status(200).json({
    success: true,
    message: "Complaint assigned successfully.",
    complaint: updatedComplaint
  });
});

const reassignComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    throw new ApiError(404, "Complaint not found.");
  }

  let department = null;
  if (req.body.department) {
    department = await Department.findById(req.body.department);
    if (!department) {
      throw new ApiError(404, "Department not found.");
    }
    complaint.department = department._id;
  }

  let assignee = null;
  if (req.body.assignedTo) {
    assignee = await User.findById(req.body.assignedTo);
    if (!assignee) {
      throw new ApiError(404, "Assigned user not found.");
    }
    complaint.assignedTo = assignee._id;
  } else {
    complaint.assignedTo = null;
  }

  complaint.status = COMPLAINT_STATUS.ASSIGNED;
  complaint.updates.push({
    status: COMPLAINT_STATUS.ASSIGNED,
    message: req.body.message || "Complaint reassigned successfully.",
    updatedBy: req.user._id
  });
  await complaint.save();

  await notifyUsers({
    userIds: [complaint.userId, assignee?._id].filter(Boolean),
    title: "Complaint reassigned",
    message: `${complaint.title} has been reassigned.`,
    type: "complaint_reassigned",
    relatedComplaintId: complaint._id
  });

  const updatedComplaint = await Complaint.findById(complaint._id).populate(complaintPopulate);

  res.status(200).json({
    success: true,
    message: "Complaint reassigned successfully.",
    complaint: updatedComplaint
  });
});

module.exports = {
  createComplaint,
  getComplaints,
  getMyComplaints,
  getComplaintById,
  updateComplaintStatus,
  requestResolveComplaint,
  approveResolveComplaint,
  rejectResolveComplaint,
  assignComplaint,
  reassignComplaint
};
