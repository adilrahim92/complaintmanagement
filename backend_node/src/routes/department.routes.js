const express = require("express");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const validate = require("../middleware/validate.middleware");
const {
  createDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment
} = require("../controllers/department.controller");
const {
  departmentIdParamValidation,
  createDepartmentValidation,
  updateDepartmentValidation
} = require("../validators/department.validator");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.get("/", getDepartments);
router.get("/:id", departmentIdParamValidation, validate, getDepartmentById);
router.post("/", protect, authorize(ROLES.ADMIN), createDepartmentValidation, validate, createDepartment);
router.patch(
  "/:id",
  protect,
  authorize(ROLES.ADMIN),
  updateDepartmentValidation,
  validate,
  updateDepartment
);
router.delete(
  "/:id",
  protect,
  authorize(ROLES.ADMIN),
  departmentIdParamValidation,
  validate,
  deleteDepartment
);

module.exports = router;
