const express = require("express");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");
const { overview, departments, monthly, feedback } = require("../controllers/analytics.controller");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(protect, authorize(ROLES.ADMIN, ROLES.HOD));

router.get("/overview", overview);
router.get("/departments", departments);
router.get("/monthly", monthly);
router.get("/feedback", feedback);

module.exports = router;
