/* ===========================================
 *  Student Model
 *  - All database queries for the students table
 *  - Uses parameterized queries to prevent SQL injection
 * =========================================== */

const { pool } = require("../config/db");

const StudentModel = {
  // ─────────────────────────────────────────
  // CREATE — Insert a new student
  // ─────────────────────────────────────────
  create: async (studentData) => {
    const {
      admission_number,
      name,
      course,
      year,
      date_of_birth,
      email,
      mobile_number,
      gender,
      address,
      photo,
    } = studentData;

    const query = `
      INSERT INTO students
        (admission_number, name, course, year, date_of_birth, email, mobile_number, gender, address, photo)
      VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *;
    `;

    const values = [
      admission_number,
      name,
      course,
      year,
      date_of_birth,
      email,
      mobile_number,
      gender,
      address,
      photo || null,
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  },

  // ─────────────────────────────────────────
  // READ — Get all students (with optional search & filter)
  // ─────────────────────────────────────────
  findAll: async (filters = {}) => {
    let query = `SELECT * FROM students`;
    const values = [];
    const conditions = [];

    // Search by name, email, or admission number
    if (filters.search) {
      values.push(`%${filters.search}%`);
      conditions.push(`
        (name ILIKE $${values.length}
         OR email ILIKE $${values.length}
         OR admission_number ILIKE $${values.length})
      `);
    }

    // Filter by course
    if (filters.course) {
      values.push(filters.course);
      conditions.push(`course = $${values.length}`);
    }

    // Filter by year
    if (filters.year) {
      values.push(parseInt(filters.year, 10));
      conditions.push(`year = $${values.length}`);
    }

    // Filter by gender
    if (filters.gender) {
      values.push(filters.gender);
      conditions.push(`gender = $${values.length}`);
    }

    // Append WHERE clause if conditions exist
    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(" AND ")}`;
    }

    // Default ordering: newest first
    query += ` ORDER BY created_at DESC`;

    const result = await pool.query(query, values);
    return result.rows;
  },

  // ─────────────────────────────────────────
  // READ — Get a single student by ID
  // ─────────────────────────────────────────
  findById: async (id) => {
    const query = `SELECT * FROM students WHERE id = $1`;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  // ─────────────────────────────────────────
  // READ — Find by admission number (for uniqueness check)
  // ─────────────────────────────────────────
  findByAdmissionNumber: async (admissionNumber) => {
    const query = `SELECT * FROM students WHERE admission_number = $1`;
    const result = await pool.query(query, [admissionNumber]);
    return result.rows[0] || null;
  },

  // ─────────────────────────────────────────
  // READ — Find by email (for uniqueness check)
  // ─────────────────────────────────────────
  findByEmail: async (email) => {
    const query = `SELECT * FROM students WHERE email = $1`;
    const result = await pool.query(query, [email]);
    return result.rows[0] || null;
  },

  // ─────────────────────────────────────────
  // UPDATE — Modify an existing student by ID
  // ─────────────────────────────────────────
  update: async (id, studentData) => {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    // Dynamically build SET clause from provided fields
    const allowedFields = [
      "name",
      "course",
      "year",
      "date_of_birth",
      "email",
      "mobile_number",
      "gender",
      "address",
      "photo",
    ];

    for (const field of allowedFields) {
      if (studentData[field] !== undefined) {
        fields.push(`${field} = $${paramIndex}`);
        values.push(studentData[field]);
        paramIndex++;
      }
    }

    // Nothing to update
    if (fields.length === 0) return null;

    values.push(id);

    const query = `
      UPDATE students
      SET ${fields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *;
    `;

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  },

  // ─────────────────────────────────────────
  // DELETE — Remove a student by ID
  // ─────────────────────────────────────────
  delete: async (id) => {
    const query = `DELETE FROM students WHERE id = $1 RETURNING *`;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  // ─────────────────────────────────────────
  // UTILITY — Get the next admission number
  // ─────────────────────────────────────────
  getNextAdmissionNumber: async () => {
    const query = `
      SELECT admission_number FROM students
      ORDER BY id DESC
      LIMIT 1;
    `;
    const result = await pool.query(query);

    if (result.rows.length === 0) {
      return "ADM-0001";
    }

    // Extract numeric part and increment
    const lastNumber = result.rows[0].admission_number;
    const numericPart = parseInt(lastNumber.split("-")[1], 10);
    const nextNumber = numericPart + 1;

    return `ADM-${String(nextNumber).padStart(4, "0")}`;
  },
};

module.exports = StudentModel;
