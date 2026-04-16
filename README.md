# 🎓 Student Management System — Backend API

RESTful API built with **Node.js**, **Express.js**, and **PostgreSQL** for managing student records.

---

## 📁 Project Structure

```
backend/
├── config/
│   └── db.js                 # PostgreSQL connection pool & table initialization
├── controllers/
│   └── studentController.js  # Request handlers (business logic)
├── middlewares/
│   ├── upload.js             # Multer config for photo uploads
│   └── validate.js           # Express-validator rules
├── models/
│   └── studentModel.js       # Database queries (SQL layer)
├── routes/
│   └── studentRoutes.js      # API route definitions
├── uploads/                  # Uploaded student photos
├── .env                      # Environment variables (not committed)
├── .env.example              # Environment variables template
├── .gitignore
├── package.json
├── README.md
└── server.js                 # Application entry point
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v16+ installed
- **PostgreSQL** installed and running
- A PostgreSQL database created (e.g., `student_management`)

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Copy the example env file and update with your PostgreSQL credentials:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password_here
DB_NAME=student_management
CORS_ORIGIN=http://localhost:3000
```

### 3. Create the Database

Open `psql` or pgAdmin and run:

```sql
CREATE DATABASE student_management;
```

> The `students` table is **auto-created** when the server starts.

### 4. Start the Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The server will start at **http://localhost:5000**

---

## 📡 API Endpoints

| Method   | Endpoint             | Description                      |
|----------|----------------------|----------------------------------|
| `GET`    | `/api/health`        | Health check                     |
| `GET`    | `/api/students`      | Fetch all students               |
| `GET`    | `/api/students/:id`  | Fetch a single student by ID     |
| `POST`   | `/api/students`      | Add a new student                |
| `PUT`    | `/api/students/:id`  | Update an existing student       |
| `DELETE` | `/api/students/:id`  | Delete a student                 |

### Query Parameters (GET /api/students)

| Parameter | Type   | Description                                  |
|-----------|--------|----------------------------------------------|
| `search`  | string | Search by name, email, or admission number   |
| `course`  | string | Filter by course                             |
| `year`    | number | Filter by year (1–6)                         |
| `gender`  | string | Filter by gender (Male, Female, Other)       |

**Example:**
```
GET /api/students?search=john&course=Engineering&year=2
```

### POST /api/students — Request Body (multipart/form-data)

| Field          | Type   | Required | Description                        |
|----------------|--------|----------|------------------------------------|
| name           | string | ✅       | Student full name (2–100 chars)    |
| course         | string | ✅       | Course name                        |
| year           | number | ✅       | Year of study (1–6)               |
| date_of_birth  | string | ✅       | ISO 8601 date (YYYY-MM-DD)        |
| email          | string | ✅       | Unique email address               |
| mobile_number  | string | ✅       | 10–15 digit phone number           |
| gender         | string | ✅       | Male, Female, or Other             |
| address        | string | ✅       | Student address (min 5 chars)      |
| photo          | file   | ❌       | Image file (jpg, png, gif, webp)   |

> **Note:** `admission_number` is auto-generated (e.g., ADM-0001, ADM-0002, ...).

### Sample Response

```json
{
  "success": true,
  "message": "Student added successfully",
  "data": {
    "id": 1,
    "admission_number": "ADM-0001",
    "name": "John Doe",
    "course": "Computer Science",
    "year": 2,
    "date_of_birth": "2000-05-15",
    "email": "john@example.com",
    "mobile_number": "9876543210",
    "gender": "Male",
    "address": "123 Main Street, City",
    "photo": "/uploads/abc123.jpg",
    "created_at": "2026-04-15T15:30:00.000Z",
    "updated_at": "2026-04-15T15:30:00.000Z"
  }
}
```

---

## 🗄️ Database Schema

```sql
CREATE TABLE students (
  id              SERIAL PRIMARY KEY,
  admission_number VARCHAR(20)  UNIQUE NOT NULL,
  name            VARCHAR(100) NOT NULL,
  course          VARCHAR(100) NOT NULL,
  year            INTEGER      NOT NULL CHECK (year >= 1 AND year <= 6),
  date_of_birth   DATE         NOT NULL,
  email           VARCHAR(150) UNIQUE NOT NULL,
  mobile_number   VARCHAR(15)  NOT NULL,
  gender          VARCHAR(10)  NOT NULL CHECK (gender IN ('Male','Female','Other')),
  address         TEXT         NOT NULL,
  photo           VARCHAR(255) DEFAULT NULL,
  created_at      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);
```

---

## ✅ Features

- ✅ Full CRUD operations for student records
- ✅ Auto-generated unique admission numbers (ADM-XXXX)
- ✅ Photo upload with file type & size validation (max 5 MB)
- ✅ Input validation (frontend & backend)
- ✅ Search & filter (by name, email, course, year, gender)
- ✅ Duplicate email detection
- ✅ Auto-updating `updated_at` timestamp via PostgreSQL trigger
- ✅ CORS configured for frontend integration
- ✅ Environment variable based configuration
- ✅ Clean error handling with descriptive messages
