// server.js
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
require("dotenv").config();
const { Pool } = require("pg"); 
const jwt = require("jsonwebtoken");
const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false } // Required for Neon
});

const initializeDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        password TEXT NOT NULL,
        age INTEGER,
        gender VARCHAR(50),
        no VARCHAR(50),
        jwt TEXT
      );
      CREATE TABLE IF NOT EXISTS students (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        age INTEGER,
        stclass VARCHAR(50)
      );
    `);
    console.log("✅ PostgreSQL connected & tables ready.");
  } catch (error) {
    console.error("❌ Database initialization error:", error.message);
  }
};

// ✅ Signup route
app.post("/signup", async (req, res) => {
  const { username, password, age, gender, no } = req.body;

  try {
    const existingUser = await pool.query(
      "SELECT * FROM users WHERE username=$1",
      [username]
    );
    if (existingUser.rows.length > 0) {
      return res.send("user already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const jwtToken = jwt.sign({ username }, process.env.JWT_SECRET, { expiresIn: '1h' });

    await pool.query(
      "INSERT INTO users (username, password, age, gender, no, jwt) VALUES ($1, $2, $3, $4, $5, $6)",
      [username, hashedPassword, age, gender, no, jwtToken]
    );

    res.send(true);
  } catch (error) {
    console.error("❌ Signup error:", error.message);
    res.status(500).send(false);
  }
});

// ✅ Login route
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const userResult = await pool.query(
      "SELECT * FROM users WHERE username=$1",
      [username]
    );
    const user = userResult.rows[0];

    if (!user) return res.json({ login: false });

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (isPasswordValid) {
      res.json({ login: true, message: "Login successful", token: user.jwt });
    } else {
      res.json({ login: false, message: "Invalid password" });
    }
  } catch (error) {
    console.error("❌ Login error:", error.message);
    res.status(500).json({ login: false, message: "Server error" });
  }
});

app.post("/", async (req, res) => {
  const { name, age, stclass } = req.body;
  try {
    await pool.query(
      "INSERT INTO students (name, age, stclass) VALUES ($1, $2, $3)",
      [name, age, stclass]
    );
    res.json({ message: "Student added successfully", success: true });
  } catch (error) {
    console.error("❌ Error inserting student:", error.message);
    res.status(500).json({ error: "Failed to add student", success: false });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Start server
app.listen(port, async () => {
  await initializeDb();
  console.log(`🚀 Server running on port ${port}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});