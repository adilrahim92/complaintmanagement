const { body, param } = require("express-validator");
const { COMPLAINT_STATUS } = require("../utils/constants");

const complaintIdParamValidation = [
  param("id").isMongoId().withMessage("Invalid complaint id.")
];

const createComplaintValidation = [
  body("title").trim().notEmpty().withMessage("Complaint title is required."),
  body("description").trim().notEmpty().withMessage("Complaint description is required."),
  body("location").trim().notEmpty().withMessage("Location is required."),
  body("category").optional().trim().notEmpty().withMessage("Category cannot be empty."),
  body("department")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Department must be a valid id.")
];

const updateComplaintStatusValidation = [
  ...complaintIdParamValidation,
  body("status")
    .isIn(Object.values(COMPLAINT_STATUS))
    .withMessage("Invalid complaint status."),
  body("message").optional().trim()
];

const assignComplaintValidation = [
  ...complaintIdParamValidation,
  body("department")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Department must be a valid id."),
  body("assignedTo")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("assignedTo must be a valid id."),
  body("message").optional().trim()
];

const resolutionRequestValidation = [
  ...complaintIdParamValidation,
  body("message").optional().trim()
];

module.exports = {
  complaintIdParamValidation,
  createComplaintValidation,
  updateComplaintStatusValidation,
  assignComplaintValidation,
  resolutionRequestValidation
};
