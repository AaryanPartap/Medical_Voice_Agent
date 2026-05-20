const { db } = require("../config/firebase");

// This is our fixed master schedule for a given day.
// In a full SaaS app, this would also come from a database based on clinic/doctor schedules.
const MASTER_SCHEDULE = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "1:30 PM",
  "3:00 PM",
  "4:00 PM"
];

const getAvailability = async (req, res) => {
  try {
    // We expect the date to be passed in the query or body.
    // If not provided, default to today (in YYYY-MM-DD format).
    // Note: Vapi might send data in req.body for tool calls.
    // Vapi nests tool parameters in message.toolCalls[0].function.arguments
    let args = req.body || {};
    if (args.message?.toolCalls?.[0]?.function?.arguments) {
      args = args.message.toolCalls[0].function.arguments;
    }

    const date = args?.date || req.query?.date || new Date().toISOString().split('T')[0];
    const clinicId = args?.clinicId || req.query?.clinicId || "clinic-1";
    const doctorId = args?.doctorId || req.query?.doctorId || "general";

    if (!db) {
      // If Firebase is not configured, fallback to hardcoded slots for testing
      return res.status(200).json({
        slots: ["10 AM", "1:30 PM", "4 PM"],
        message: "Warning: Firebase not connected. Showing mock availability."
      });
    }

    // Query Firestore for appointments on the requested date for the specific clinic and doctor
    const appointmentsSnapshot = await db
      .collection("appointments")
      .where("date", "==", date)
      .where("clinicId", "==", clinicId)
      .where("doctorId", "==", doctorId)
      .get();

    // Extract the booked time slots from the snapshot
    const bookedSlots = appointmentsSnapshot.docs.map(doc => doc.data().timeSlot);

    // Calculate available slots by filtering out the booked ones from the master schedule
    const availableSlots = MASTER_SCHEDULE.filter(slot => !bookedSlots.includes(slot));

    return res.status(200).json({
      date: date,
      clinicId: clinicId,
      doctorId: doctorId,
      slots: availableSlots
    });

  } catch (error) {
    console.error("Error fetching availability:", error);
    return res.status(500).json({ error: "Failed to fetch availability" });
  }
};

module.exports = {
  getAvailability
};
