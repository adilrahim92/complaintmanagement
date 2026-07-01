const express = require("express");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const validate = require("../middleware/validate.middleware");
const {
  getUsers,
  getUserById,
  updateUser,
  updateUserStatus
} = require("../controllers/user.controller");
const {
  userIdParamValidation,
  updateUserValidation,
  updateUserStatusValidation
} = require("../validators/user.validator");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.get("/", protect, authorize(ROLES.ADMIN), getUsers);
router.get("/:id", protect, userIdParamValidation, validate, getUserById);
router.patch("/:id", protect, updateUserValidation, validate, updateUser);
router.patch(
  "/:id/status",
  protect,
  authorize(ROLES.ADMIN),
  updateUserStatusValidation,
  validate,
  updateUserStatus
);

module.exports = router;
