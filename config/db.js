// const { Pool } = require("pg");

// const pool = new Pool({
//   host: process.env.DB_HOST || "localhost",
//   port: parseInt(process.env.DB_PORT, 10) || 5432,
//   user: process.env.DB_USER || "postgres",
//   password: process.env.DB_PASSWORD || "",
//   database: process.env.DB_NAME || "student_management",
// });

// pool.on("connect", () => {
//   console.log("Connected to PostgreSQL database");
// });

// pool.on("error", (err) => {
//   console.error("Unexpected PostgreSQL error:", err.message);
//   process.exit(-1);
// });

// const initializeDatabase = async () => {
//   const createTableQuery = `
//     CREATE TABLE IF NOT EXISTS students (
//       id              SERIAL PRIMARY KEY,
//       admission_number VARCHAR(20)  UNIQUE NOT NULL,
//       name            VARCHAR(100) NOT NULL,
//       course          VARCHAR(100) NOT NULL,
//       year            INTEGER      NOT NULL CHECK (year >= 1 AND year <= 6),
//       date_of_birth   DATE         NOT NULL,
//       email           VARCHAR(150) UNIQUE NOT NULL,
//       mobile_number   VARCHAR(15)  NOT NULL,
//       gender          VARCHAR(10)  NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
//       address         TEXT         NOT NULL,
//       photo           VARCHAR(255) DEFAULT NULL,
//       created_at      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
//       updated_at      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
//     );
//   `;

//   const createTriggerQuery = `
//     CREATE OR REPLACE FUNCTION update_updated_at_column()
//     RETURNS TRIGGER AS $$
//     BEGIN
//       NEW.updated_at = CURRENT_TIMESTAMP;
//       RETURN NEW;
//     END;
//     $$ LANGUAGE plpgsql;

//     DO $$
//     BEGIN
//       IF NOT EXISTS (
//         SELECT 1 FROM pg_trigger WHERE tgname = 'set_updated_at'
//       ) THEN
//         CREATE TRIGGER set_updated_at
//           BEFORE UPDATE ON students
//           FOR EACH ROW
//           EXECUTE FUNCTION update_updated_at_column();
//       END IF;
//     END;
//     $$;
//   `;

//   try {
//     await pool.query(createTableQuery);
//     await pool.query(createTriggerQuery);
//     console.log("✅ Database tables initialized successfully");
//   } catch (error) {
//     console.error("Error initializing database:", error.message);
//     throw error;
//   }
// };

// module.exports = { pool, initializeDatabase };


const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

pool.on("connect", () => {
  console.log("✅ Connected to Supabase PostgreSQL");
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL error:", err.message);
  process.exit(-1);
});

const initializeDatabase = async () => {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS students (
      id SERIAL PRIMARY KEY,
      admission_number VARCHAR(20) UNIQUE NOT NULL,
      name VARCHAR(100) NOT NULL,
      course VARCHAR(100) NOT NULL,
      year INTEGER NOT NULL CHECK (year >= 1 AND year <= 6),
      date_of_birth DATE NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      mobile_number VARCHAR(15) NOT NULL,
      gender VARCHAR(10) NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
      address TEXT NOT NULL,
      photo VARCHAR(255) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const createTriggerQuery = `
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = CURRENT_TIMESTAMP;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_trigger WHERE tgname = 'set_updated_at'
      ) THEN
        CREATE TRIGGER set_updated_at
          BEFORE UPDATE ON students
          FOR EACH ROW
          EXECUTE FUNCTION update_updated_at_column();
      END IF;
    END;
    $$;
  `;

  try {
    await pool.query(createTableQuery);
    await pool.query(createTriggerQuery);
    console.log("✅ Database tables initialized successfully");
  } catch (error) {
    console.error("❌ Error initializing database:", error.message);
    throw error;
  }
};

module.exports = { pool, initializeDatabase };