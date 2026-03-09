const express = require("express");
const pool = require("../db");

const router = express.Router();

const CACHE_SIZE = 5000;

router.get("/", async (req, res) => {

  const lastId = parseInt(req.query.lastId) || 0;

  try {

    const result = await pool.query(
      `
      SELECT *
      FROM view_details
      WHERE id > $1
      ORDER BY id
      LIMIT $2
      `,
      [lastId, CACHE_SIZE]
    );

    console.log("Rows returned:", result.rows.length);

    res.json(result.rows);

  } catch (err) {

    console.error("Error fetching users:", err);
    res.status(500).json({ error: "Server error" });

  }

});

module.exports = router;