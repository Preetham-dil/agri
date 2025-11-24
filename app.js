// ================================
//            IMPORTS
// ================================
const express = require("express");
const pool = require("./db");

const app = express();
app.use(express.json());
app.use(express.static("public")); // serve all HTML inside public/

console.log("app.js started");

// ================================
//            AUTH ROUTES
// ================================
const authRoutes = require("./routes/authRoutes");
const cropRoutes = require("./routes/cropRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/crops", cropRoutes);

// ================================
//           USERS (ADMIN)
// ================================
app.get("/api/users", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, email, role FROM users"
    );
    res.json(rows);
  } catch (err) {
    console.log("USERS ERROR:", err);
    res.status(500).json({ message: "server error", error: err.message });
  }
});

// ================================
//           PLACE ORDER
// ================================
app.post("/api/orders", async (req, res) => {
  const { buyer_id, crop_id, order_quantity_kg } = req.body;

  if (!buyer_id || !crop_id || !order_quantity_kg) {
    return res.status(400).json({
      message: "buyer_id, crop_id, order_quantity_kg are required"
    });
  }

  try {
    // 1. get crop price
    const [cropRows] = await pool.query(
      "SELECT price_per_kg FROM crops WHERE id = ?",
      [crop_id]
    );

    if (cropRows.length === 0) {
      return res.status(404).json({ message: "Crop not found" });
    }

    const price = cropRows[0].price_per_kg;
    const total_price = price * order_quantity_kg;

    // 2. insert order
    const [result] = await pool.query(
      "INSERT INTO orders (crop_id, buyer_id, order_quantity_kg, total_price, status) VALUES (?, ?, ?, ?, 'PENDING')",
      [crop_id, buyer_id, order_quantity_kg, total_price]
    );

    res.json({
      message: "Order placed successfully",
      order_id: result.insertId,
      total_price: total_price
    });

  } catch (err) {
    console.log("ORDER ERROR:", err);
    res.status(500).json({ message: "server error", error: err.message });
  }
});

// ================================
//        GET ORDERS (ADMIN/BUYER)
// ================================
app.get("/api/orders", async (req, res) => {
  const buyerId = req.query.buyer_id;

  try {
    if (buyerId) {
      const [rows] = await pool.query(
        "SELECT * FROM orders WHERE buyer_id = ?",
        [buyerId]
      );
      return res.json(rows);
    }

    const [all] = await pool.query("SELECT * FROM orders");
    res.json(all);

  } catch (err) {
    console.log("GET ORDERS ERROR:", err);
    res.status(500).json({ message: "server error", error: err.message });
  }
});

// ================================
//        APPROVE ORDER (ADMIN)
// ================================
app.put("/api/orders/:id/approve", async (req, res) => {
  const id = req.params.id;

  try {
    await pool.query(
      "UPDATE orders SET status = 'CONFIRMED' WHERE id = ?",
      [id]
    );
    res.json({ message: "Order approved successfully" });

  } catch (err) {
    console.log("APPROVE ERROR:", err);
    res.status(500).json({ message: "server error", error: err.message });
  }
});

// ================================
//        CANCEL ORDER (ADMIN)
// ================================
app.put("/api/orders/:id/cancel", async (req, res) => {
  const id = req.params.id;

  try {
    await pool.query(
      "UPDATE orders SET status = 'CANCELLED' WHERE id = ?",
      [id]
    );
    res.json({ message: "Order cancelled successfully" });

  } catch (err) {
    console.log("CANCEL ERROR:", err);
    res.status(500).json({ message: "server error", error: err.message });
  }
});

// ================================
//        START SERVER
// ================================
const PORT = 4000;
app.listen(PORT, () => {
  console.log("Agri server running on port " + PORT);
});