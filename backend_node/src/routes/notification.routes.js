const express = require("express");
const { param } = require("express-validator");
const { protect } = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead
} = require("../controllers/notification.controller");

const router = express.Router();

router.use(protect);

router.get("/", getNotifications);
router.patch("/:id/read", param("id").isMongoId().withMessage("Invalid notification id."), validate, markNotificationRead);
router.patch("/read-all", markAllNotificationsRead);

module.exports = router;
