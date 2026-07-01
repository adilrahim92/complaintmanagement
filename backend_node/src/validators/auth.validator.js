const { body } = require("express-validator");
const { ROLES } = require("../utils/constants");

const registerValidation = [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("email").isEmail().withMessage("Please enter a valid email address."),
  body("rollNumberOrEmployeeId")
    .trim()
    .notEmpty()
    .withMessage("Roll number or employee ID is required."),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long."),
  body("role")
    .isIn(Object.values(ROLES))
    .withMessage("Invalid role selected."),
  body("department")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Department must be a valid id.")
];

const loginValidation = [
  body("email").isEmail().withMessage("Please enter a valid email address."),
  body("password").notEmpty().withMessage("Password is required.")
];

module.exports = {
  registerValidation,
  loginValidation
};
