const express = require("express");
const SupportMessage = require("../models/SupportMessage");

const router = express.Router();

// POST /api/support
router.post("/", async (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ message: "name, email, subject, message are required" });
  }
  const ticket = await SupportMessage.create({ name, email, subject, message });
  return res.status(201).json(ticket);
});

module.exports = router;


