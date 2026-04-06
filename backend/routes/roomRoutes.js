const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");

router.post("/create", (req, res) => {
  const roomId = uuidv4().slice(0, 6); // short id
  res.json({ roomId });
});

module.exports = router;