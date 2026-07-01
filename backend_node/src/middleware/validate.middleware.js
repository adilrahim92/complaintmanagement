const { validationResult } = require("express-validator");
const ApiError = require("../utils/apiError");

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const validationErrors = errors.array();
    return next(new ApiError(422, validationErrors[0]?.msg || "Validation failed.", validationErrors));
  }

  next();
};

module.exports = validate;
