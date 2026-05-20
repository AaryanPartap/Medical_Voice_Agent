require("dotenv").config();
const express = require("express");

const availabilityRoutes = require("./routes/availability");
const bookingRoutes = require("./routes/booking");
const cancelRoutes = require("./routes/cancel");
const rescheduleRoutes = require("./routes/reschedule");
const faqRoutes = require("./routes/faq");
const patientsRoutes = require("./routes/patients");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Medical Voice AI Backend Running");
});

// Route for dynamic availability
app.use("/availability", availabilityRoutes);

// Route for booking appointments
app.use("/book-appointment", bookingRoutes);

// Route for cancelling appointments
app.use("/cancel-appointment", cancelRoutes);

// Route for rescheduling appointments
app.use("/reschedule-appointment", rescheduleRoutes);

// Route for fetching clinic FAQ / info
app.use("/clinic-info", faqRoutes);

// Route for verifying patients
app.use("/verify-patient", patientsRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});