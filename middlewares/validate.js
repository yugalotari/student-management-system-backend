/* ===========================================
 *  Validation Middleware
 *  - Uses express-validator for request validation
 *  - Validates student data on create & update
 * =========================================== */

const { body, param, validationResult } = require("express-validator");

// ───────────────────────────────────────────
// Handle Validation Errors
// ───────────────────────────────────────────
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Clean up uploaded file if validation fails
    if (req.file) {
      const fs = require("fs");
      fs.unlinkSync(req.file.path);
    }

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }

  next();
};

// ───────────────────────────────────────────
// Validate Student Creation (POST)
// ───────────────────────────────────────────
const validateCreateStudent = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters"),

  body("course")
    .trim()
    .notEmpty()
    .withMessage("Course is required")
    .isLength({ max: 100 })
    .withMessage("Course must not exceed 100 characters"),

  body("year")
    .notEmpty()
    .withMessage("Year is required")
    .isInt({ min: 1, max: 6 })
    .withMessage("Year must be between 1 and 6"),

  body("date_of_birth")
    .notEmpty()
    .withMessage("Date of birth is required")
    .isISO8601()
    .withMessage("Date of birth must be a valid date (YYYY-MM-DD)")
    .custom((value) => {
      const dob = new Date(value);
      const today = new Date();
      if (dob >= today) {
        throw new Error("Date of birth must be in the past");
      }
      return true;
    }),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),

  body("mobile_number")
    .trim()
    .notEmpty()
    .withMessage("Mobile number is required")
    .matches(/^\+?[0-9]{10,15}$/)
    .withMessage("Mobile number must be 10–15 digits"),

  body("gender")
    .trim()
    .notEmpty()
    .withMessage("Gender is required")
    .isIn(["Male", "Female", "Other"])
    .withMessage("Gender must be Male, Female, or Other"),

  body("address")
    .trim()
    .notEmpty()
    .withMessage("Address is required")
    .isLength({ min: 5 })
    .withMessage("Address must be at least 5 characters"),

  handleValidationErrors,
];

// ───────────────────────────────────────────
// Validate Student Update (PUT)
// — All fields are optional on update
// ───────────────────────────────────────────
const validateUpdateStudent = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters"),

  body("course")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Course must not exceed 100 characters"),

  body("year")
    .optional()
    .isInt({ min: 1, max: 6 })
    .withMessage("Year must be between 1 and 6"),

  body("date_of_birth")
    .optional()
    .isISO8601()
    .withMessage("Date of birth must be a valid date (YYYY-MM-DD)")
    .custom((value) => {
      const dob = new Date(value);
      const today = new Date();
      if (dob >= today) {
        throw new Error("Date of birth must be in the past");
      }
      return true;
    }),

  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),

  body("mobile_number")
    .optional()
    .trim()
    .matches(/^\+?[0-9]{10,15}$/)
    .withMessage("Mobile number must be 10–15 digits"),

  body("gender")
    .optional()
    .trim()
    .isIn(["Male", "Female", "Other"])
    .withMessage("Gender must be Male, Female, or Other"),

  body("address")
    .optional()
    .trim()
    .isLength({ min: 5 })
    .withMessage("Address must be at least 5 characters"),

  handleValidationErrors,
];

// ───────────────────────────────────────────
// Validate ID Parameter
// ───────────────────────────────────────────
const validateIdParam = [
  param("id").isInt({ min: 1 }).withMessage("Student ID must be a positive integer"),
  handleValidationErrors,
];

module.exports = {
  validateCreateStudent,
  validateUpdateStudent,
  validateIdParam,
};
