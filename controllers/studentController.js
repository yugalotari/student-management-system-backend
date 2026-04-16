/* ===========================================
 *  Student Controller
 *  - Handles request/response logic
 *  - Delegates data operations to the model
 * =========================================== */

const path = require("path");
const fs = require("fs");
const StudentModel = require("../models/studentModel");

const StudentController = {
  // ─────────────────────────────────────────
  // GET /api/students
  // Fetch all students with optional filters
  // ─────────────────────────────────────────
  getAllStudents: async (req, res) => {
    try {
      const filters = {
        search: req.query.search || "",
        course: req.query.course || "",
        year: req.query.year || "",
        gender: req.query.gender || "",
      };

      const students = await StudentModel.findAll(filters);

      return res.status(200).json({
        success: true,
        count: students.length,
        data: students,
      });
    } catch (error) {
      console.error("Error fetching students:", error.message);
      return res.status(500).json({
        success: false,
        message: "Internal server error while fetching students",
      });
    }
  },

  // ─────────────────────────────────────────
  // GET /api/students/:id
  // Fetch a single student by ID
  // ─────────────────────────────────────────
  getStudentById: async (req, res) => {
    try {
      const { id } = req.params;
      const student = await StudentModel.findById(id);

      if (!student) {
        return res.status(404).json({
          success: false,
          message: `Student with ID ${id} not found`,
        });
      }

      return res.status(200).json({
        success: true,
        data: student,
      });
    } catch (error) {
      console.error("Error fetching student:", error.message);
      return res.status(500).json({
        success: false,
        message: "Internal server error while fetching student",
      });
    }
  },

  // ─────────────────────────────────────────
  // POST /api/students
  // Add a new student (with optional photo)
  // ─────────────────────────────────────────
  createStudent: async (req, res) => {
    try {
      const {
        name,
        course,
        year,
        date_of_birth,
        email,
        mobile_number,
        gender,
        address,
      } = req.body;

      // Check for duplicate email
      const existingEmail = await StudentModel.findByEmail(email);
      if (existingEmail) {
        // Clean up uploaded file if email is duplicate
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        return res.status(409).json({
          success: false,
          message: "A student with this email already exists",
        });
      }

      // Auto-generate admission number
      const admission_number = await StudentModel.getNextAdmissionNumber();

      // Build student data object
      const studentData = {
        admission_number,
        name,
        course,
        year: parseInt(year, 10),
        date_of_birth,
        email,
        mobile_number,
        gender,
        address,
        photo: req.file ? `/uploads/${req.file.filename}` : null,
      };

      const newStudent = await StudentModel.create(studentData);

      return res.status(201).json({
        success: true,
        message: "Student added successfully",
        data: newStudent,
      });
    } catch (error) {
      // Clean up uploaded file on error
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      console.error("Error creating student:", error.message);
      return res.status(500).json({
        success: false,
        message: "Internal server error while creating student",
      });
    }
  },

  // ─────────────────────────────────────────
  // PUT /api/students/:id
  // Update an existing student
  // ─────────────────────────────────────────
  updateStudent: async (req, res) => {
    try {
      const { id } = req.params;

      // Check if student exists
      const existingStudent = await StudentModel.findById(id);
      if (!existingStudent) {
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        return res.status(404).json({
          success: false,
          message: `Student with ID ${id} not found`,
        });
      }

      // Check for email uniqueness (if email is being changed)
      if (req.body.email && req.body.email !== existingStudent.email) {
        const emailTaken = await StudentModel.findByEmail(req.body.email);
        if (emailTaken) {
          if (req.file) {
            fs.unlinkSync(req.file.path);
          }
          return res.status(409).json({
            success: false,
            message: "A student with this email already exists",
          });
        }
      }

      // Build update data (only include provided fields)
      const updateData = {};
      const fields = [
        "name",
        "course",
        "year",
        "date_of_birth",
        "email",
        "mobile_number",
        "gender",
        "address",
      ];

      for (const field of fields) {
        if (req.body[field] !== undefined) {
          updateData[field] =
            field === "year" ? parseInt(req.body[field], 10) : req.body[field];
        }
      }

      // Handle photo update
      if (req.file) {
        updateData.photo = `/uploads/${req.file.filename}`;

        // Delete old photo file if it exists
        if (existingStudent.photo) {
          const oldPhotoPath = path.join(
            __dirname,
            "..",
            existingStudent.photo
          );
          if (fs.existsSync(oldPhotoPath)) {
            fs.unlinkSync(oldPhotoPath);
          }
        }
      }

      const updatedStudent = await StudentModel.update(id, updateData);

      return res.status(200).json({
        success: true,
        message: "Student updated successfully",
        data: updatedStudent,
      });
    } catch (error) {
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      console.error("Error updating student:", error.message);
      return res.status(500).json({
        success: false,
        message: "Internal server error while updating student",
      });
    }
  },

  // ─────────────────────────────────────────
  // DELETE /api/students/:id
  // Remove a student record
  // ─────────────────────────────────────────
  deleteStudent: async (req, res) => {
    try {
      const { id } = req.params;
      const student = await StudentModel.findById(id);

      if (!student) {
        return res.status(404).json({
          success: false,
          message: `Student with ID ${id} not found`,
        });
      }

      // Delete associated photo file
      if (student.photo) {
        const photoPath = path.join(__dirname, "..", student.photo);
        if (fs.existsSync(photoPath)) {
          fs.unlinkSync(photoPath);
        }
      }

      await StudentModel.delete(id);

      return res.status(200).json({
        success: true,
        message: "Student deleted successfully",
        data: student,
      });
    } catch (error) {
      console.error("Error deleting student:", error.message);
      return res.status(500).json({
        success: false,
        message: "Internal server error while deleting student",
      });
    }
  },
};

module.exports = StudentController;
