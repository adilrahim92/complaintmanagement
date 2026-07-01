const { body, param } = require("express-validator");

const createFeedbackValidation = [
  body("complaintId").isMongoId().withMessage("Valid complaintId is required."),
  body("rating")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be between 1 and 5."),
  body("comment").optional().trim()
];

const complaintFeedbackParamValidation = [
  param("complaintId").isMongoId().withMessage("Invalid complaint id.")
];

module.exports = {
  createFeedbackValidation,
  complaintFeedbackParamValidation
};
