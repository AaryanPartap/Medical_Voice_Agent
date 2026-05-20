const express = require("express");
const router = express.Router();
const { getAvailability } = require("../controllers/availability");

// GET request for browser testing
router.get("/", getAvailability);

// POST request for Vapi tool calling (Vapi often sends POST for tool calls)
router.post("/", getAvailability);

module.exports = router;
