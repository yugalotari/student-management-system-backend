/* ===========================================
 *  Student Routes
 *  - Maps HTTP methods to controller actions
 *  - Applies validation & upload middlewares
 * =========================================== */

const express = require("express");
const router = express.Router();

const StudentController = require("../controllers/studentController");
const upload = require("../middlewares/upload");
const {
  validateCreateStudent,
  validateUpdateStudent,
  validateIdParam,
} = require("../middlewares/validate");

// ───────────────────────────────────────────
// Routes
// ───────────────────────────────────────────

// GET    /api/students       → Fetch all students (supports ?search, ?course, ?year, ?gender)
router.get("/", StudentController.getAllStudents);

// GET    /api/students/:id   → Fetch single student by ID
router.get("/:id", validateIdParam, StudentController.getStudentById);

// POST   /api/students       → Add a new student (with optional photo upload)
router.post(
  "/",
  upload.single("photo"),
  validateCreateStudent,
  StudentController.createStudent
);

// PUT    /api/students/:id   → Update an existing student
router.put(
  "/:id",
  upload.single("photo"),
  validateIdParam,
  validateUpdateStudent,
  StudentController.updateStudent
);

// DELETE /api/students/:id   → Delete a student
router.delete("/:id", validateIdParam, StudentController.deleteStudent);

module.exports = router;
