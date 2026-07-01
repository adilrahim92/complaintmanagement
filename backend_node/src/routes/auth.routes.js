const express = require("express");
const validate = require("../middleware/validate.middleware");
const { protect } = require("../middleware/auth.middleware");
const { register, login, me } = require("../controllers/auth.controller");
const { registerValidation, loginValidation } = require("../validators/auth.validator");

const router = express.Router();

router.post("/register", registerValidation, validate, register);
router.post("/login", loginValidation, validate, login);
router.get("/me", protect, me);

module.exports = router;
