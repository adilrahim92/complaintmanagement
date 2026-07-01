const { body, param } = require("express-validator");

const departmentIdParamValidation = [
  param("id").isMongoId().withMessage("Invalid department id.")
];

const createDepartmentValidation = [
  body("name").trim().notEmpty().withMessage("Department name is required."),
  body("description").optional().trim(),
  body("hodId")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("hodId must be a valid id.")
];

const updateDepartmentValidation = [
  ...departmentIdParamValidation,
  body("name").optional().trim().notEmpty().withMessage("Department name cannot be empty."),
  body("description").optional().trim(),
  body("hodId")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("hodId must be a valid id.")
];

module.exports = {
  departmentIdParamValidation,
  createDepartmentValidation,
  updateDepartmentValidation
};
