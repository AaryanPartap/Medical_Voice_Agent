const { db } = require("../config/firebase");

const cancelAppointment = async (req, res) => {
  try {
    // Vapi nests tool parameters in message.toolCalls[0].function.arguments
    let args = req.body || {};
    if (args.message?.toolCalls?.[0]?.function?.arguments) {
      args = args.message.toolCalls[0].function.arguments;
    }

    const { patientName, date, clinicId = "clinic-1", doctorId = "general" } = args;

    if (!patientName || !date) {
      return res.status(400).json({ error: "Missing required fields: patientName or date" });
    }

    if (!db) {
      return res.status(500).json({ error: "Firestore is not configured" });
    }

    // Query for the booking
    const snapshot = await db.collection("appointments")
      .where("clinicId", "==", clinicId)
      .where("doctorId", "==", doctorId)
      .where("date", "==", date)
      .where("patientName", "==", patientName)
      .get();

    if (snapshot.empty) {
      return res.status(404).json({ error: `No appointment found for ${patientName} on ${date}.` });
    }

    // Delete the matched appointment(s)
    const batch = db.batch();
    snapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });
    await batch.commit();

    return res.status(200).json({
      message: `Appointment successfully cancelled for ${patientName} on ${date}.`,
    });

  } catch (error) {
    console.error("Error cancelling appointment:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = { cancelAppointment };
