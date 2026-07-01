const { body, param } = require("express-validator");
const { ROLES } = require("../utils/constants");

const userIdParamValidation = [param("id").isMongoId().withMessage("Invalid user id.")];

const updateUserValidation = [
  ...userIdParamValidation,
  body("name").optional().trim().notEmpty().withMessage("Name cannot be empty."),
  body("email").optional().isEmail().withMessage("Email is invalid."),
  body("rollNumberOrEmployeeId")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Roll number or employee ID cannot be empty."),
  body("password")
    .optional()
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters."),
  body("role")
    .optional()
    .isIn(Object.values(ROLES))
    .withMessage("Role is invalid."),
  body("department")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Department must be a valid id.")
];

const updateUserStatusValidation = [
  ...userIdParamValidation,
  body("isActive").isBoolean().withMessage("isActive must be a boolean.")
];

module.exports = {
  userIdParamValidation,
  updateUserValidation,
  updateUserStatusValidation
};
