const express = require("express");
const authRoutes = require("./auth.routes");
const userRoutes = require("./user.routes");
const departmentRoutes = require("./department.routes");
const complaintRoutes = require("./complaint.routes");
const feedbackRoutes = require("./feedback.routes");
const notificationRoutes = require("./notification.routes");
const analyticsRoutes = require("./analytics.routes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/departments", departmentRoutes);
router.use("/complaints", complaintRoutes);
router.use("/feedback", feedbackRoutes);
router.use("/notifications", notificationRoutes);
router.use("/analytics", analyticsRoutes);

module.exports = router;
