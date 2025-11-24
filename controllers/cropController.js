const pool = require('../db');

// ADD CROP
exports.addCrop = async (req, res) => {
  const {
    farmer_id,
    crop_name,
    price_per_kg,
    available_quantity_kg,
    location,
    description
  } = req.body;

  if (!farmer_id || !crop_name || !price_per_kg || !available_quantity_kg) {
    return res.status(400).json({
      message: "farmer_id, crop_name, price_per_kg, available_quantity_kg are required"
    });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO crops (farmer_id, crop_name, price_per_kg, available_quantity_kg, location, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [farmer_id, crop_name, price_per_kg, available_quantity_kg, location, description]
    );

    return res.json({
      message: "Crop added successfully",
      crop_id: result.insertId
    });

  } catch (err) {
    console.log("Add crop error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET ALL CROPS
exports.getCrops = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM crops");
    return res.json(rows);

  } catch (err) {
    console.log("Get crops error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};