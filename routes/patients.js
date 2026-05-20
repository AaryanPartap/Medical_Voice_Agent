const express = require("express");
const router = express.Router();
const { verifyPatient } = require("../controllers/patients");

router.post("/", verifyPatient);

module.exports = router;
