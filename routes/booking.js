const express = require("express");
const router = express.Router();
const { bookAppointment } = require("../controllers/booking");

// POST request for booking an appointment
router.post("/", bookAppointment);

module.exports = router;
