const express = require("express");
const router = express.Router();
const { getClinicInfo } = require("../controllers/faq");

router.post("/", getClinicInfo);

module.exports = router;
