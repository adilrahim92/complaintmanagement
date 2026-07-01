const express = require("express");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const validate = require("../middleware/validate.middleware");
const upload = require("../middleware/upload.middleware");
const {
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
} = require("../controllers/complaint.controller");
const {
  createComplaintValidation,
  complaintIdParamValidation,
  updateComplaintStatusValidation,
  assignComplaintValidation,
  resolutionRequestValidation
} = require("../validators/complaint.validator");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(protect);

router.post("/", upload.single("image"), createComplaintValidation, validate, createComplaint);
router.get("/", getComplaints);
router.get("/my", getMyComplaints);
router.get("/:id", complaintIdParamValidation, validate, getComplaintById);
router.patch(
  "/:id/status",
  authorize(ROLES.ADMIN, ROLES.DEPARTMENT_STAFF, ROLES.HOD),
  updateComplaintStatusValidation,
  validate,
  updateComplaintStatus
);
router.patch(
  "/:id/request-resolve",
  authorize(ROLES.DEPARTMENT_STAFF, ROLES.HOD),
  resolutionRequestValidation,
  validate,
  requestResolveComplaint
);
router.patch(
  "/:id/approve-resolve",
  authorize(ROLES.ADMIN, ROLES.HOD),
  resolutionRequestValidation,
  validate,
  approveResolveComplaint
);
router.patch(
  "/:id/reject-resolve",
  authorize(ROLES.ADMIN, ROLES.HOD),
  resolutionRequestValidation,
  validate,
  rejectResolveComplaint
);
router.patch("/:id/assign", authorize(ROLES.ADMIN), assignComplaintValidation, validate, assignComplaint);
router.patch("/:id/reassign", authorize(ROLES.ADMIN), assignComplaintValidation, validate, reassignComplaint);

module.exports = router;
