const express = require("express");
const router = express.Router();
const { cancelAppointment } = require("../controllers/cancel");

router.post("/", cancelAppointment);

module.exports = router;
