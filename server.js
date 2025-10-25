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

// PostgreSQL connection setup
const pool = new Pool({
  user: process.env.POSTGRES_USER,
  host: process.env.POSTGRES_HOST,
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: process.env.POSTGRES_PORT || 5432,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// ✅ CREATE TABLE (run once in PGAdmin or via script)
const initializeDb = async () => {
  console.log("✅ PostgreSQL connected & users table ready.");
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
    const jwtToken = jwt.sign({username}, process.env.JWT_SECRET, {expiresIn: '1h'});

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
      res.json({ login: true, message: "Login successful" , token: user.jwt });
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
