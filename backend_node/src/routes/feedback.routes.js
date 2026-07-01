const express = require("express");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const validate = require("../middleware/validate.middleware");
const {
  createFeedback,
  getFeedback,
  getFeedbackByComplaint
} = require("../controllers/feedback.controller");
const {
  createFeedbackValidation,
  complaintFeedbackParamValidation
} = require("../validators/feedback.validator");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(protect);

router.post("/", createFeedbackValidation, validate, createFeedback);
router.get("/", authorize(ROLES.ADMIN, ROLES.HOD), getFeedback);
router.get(
  "/complaint/:complaintId",
  complaintFeedbackParamValidation,
  validate,
  getFeedbackByComplaint
);

module.exports = router;
