const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");

// store active rooms (import from server or move to separate file)
const rooms = require('../utils/roomStore')

// CREATE ROOM
router.post("/create", (req, res) => {
  const roomId = uuidv4().slice(0, 6);
  rooms.add(roomId);

  res.json({ roomId });
});


router.get("/exists/:roomId", (req, res) => {
  const { roomId } = req.params;

  if (rooms.has(roomId)) {
    return res.json({ exists: true });
  } else {
    return res.json({ exists: false });
  }
});

module.exports = router;