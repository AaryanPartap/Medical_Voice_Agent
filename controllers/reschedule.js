const { db } = require("../config/firebase");

const rescheduleAppointment = async (req, res) => {
  try {
    // Vapi nests tool parameters in message.toolCalls[0].function.arguments
    let args = req.body || {};
    if (args.message?.toolCalls?.[0]?.function?.arguments) {
      args = args.message.toolCalls[0].function.arguments;
    }

    const { patientName, originalDate, newDate, newTimeSlot, clinicId = "clinic-1", doctorId = "general" } = args;

    if (!patientName || !originalDate || !newDate || !newTimeSlot) {
      return res.status(400).json({ error: "Missing required fields: patientName, originalDate, newDate, or newTimeSlot" });
    }

    if (!db) {
      return res.status(500).json({ error: "Firestore is not configured" });
    }

    // Check if new slot is already booked (to prevent double booking)
    const newSlotSnapshot = await db.collection("appointments")
      .where("clinicId", "==", clinicId)
      .where("doctorId", "==", doctorId)
      .where("date", "==", newDate)
      .where("timeSlot", "==", newTimeSlot)
      .get();

    if (!newSlotSnapshot.empty) {
      return res.status(409).json({ error: `The slot ${newTimeSlot} on ${newDate} is already booked. Please choose a different time.` });
    }

    // Query for the existing booking
    const oldSlotSnapshot = await db.collection("appointments")
      .where("clinicId", "==", clinicId)
      .where("doctorId", "==", doctorId)
      .where("date", "==", originalDate)
      .where("patientName", "==", patientName)
      .get();

    if (oldSlotSnapshot.empty) {
      return res.status(404).json({ error: `No original appointment found for ${patientName} on ${originalDate}.` });
    }

    // Update the matched appointment
    const docRef = oldSlotSnapshot.docs[0].ref;
    await docRef.update({
      date: newDate,
      timeSlot: newTimeSlot,
      updatedAt: new Date().toISOString()
    });

    return res.status(200).json({
      message: `Appointment successfully rescheduled to ${newTimeSlot} on ${newDate}.`,
    });

  } catch (error) {
    console.error("Error rescheduling appointment:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = { rescheduleAppointment };
