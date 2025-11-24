// db.js
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',              // your MySQL username
  password: 'pass123', // <-- change this
  database: 'agri_market',
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = pool;