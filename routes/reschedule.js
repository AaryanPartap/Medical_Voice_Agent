const express = require("express");
const router = express.Router();
const { rescheduleAppointment } = require("../controllers/reschedule");

router.post("/", rescheduleAppointment);

module.exports = router;
