// controllers/authController.js
const pool = require('../db');

exports.login = async (req, res) => {
  const email = req.body.email;
  const password = req.body.password;

  try {
    const [rows] = await pool.query(
      "SELECT id, name, email, role FROM users WHERE email = ? AND password = ?",
      [email, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = rows[0]; // {id, name, email, role}
    return res.json({
      message: "Login successful",
      user: user
    });

  } catch (err) {
    console.log("LOGIN ERROR:", err);
    return res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
};