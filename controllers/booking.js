const { db, admin } = require("../config/firebase");

const bookAppointment = async (req, res) => {
  try {
    // Vapi nests tool parameters in message.toolCalls[0].function.arguments
    let args = req.body || {};
    if (args.message?.toolCalls?.[0]?.function?.arguments) {
      args = args.message.toolCalls[0].function.arguments;
    }

    const { patientName, phoneNumber, date, timeSlot, clinicId = "clinic-1", doctorId = "general" } = args;

    if (!patientName || !timeSlot) {
      return res.status(400).json({ error: "Missing required fields: patientName or timeSlot" });
    }

    // Default to today if date is not provided
    const appointmentDate = date || new Date().toISOString().split('T')[0];

    if (!db) {
      // Mock booking if Firebase is not connected
      console.log(`[MOCK] Booking Request: ${patientName} at ${timeSlot} on ${appointmentDate} with ${doctorId}`);
      return res.status(200).json({
        message: `Appointment successfully booked for ${patientName} at ${timeSlot} on ${appointmentDate} with ${doctorId}.`
      });
    }

    const appointmentsRef = db.collection("appointments");

    // Check if the requested slot is already booked for this doctor
    const snapshot = await appointmentsRef
      .where("date", "==", appointmentDate)
      .where("timeSlot", "==", timeSlot)
      .where("clinicId", "==", clinicId)
      .where("doctorId", "==", doctorId)
      .get();

    if (!snapshot.empty) {
      // Slot is already booked (double booking prevention)
      return res.status(409).json({ 
        error: "Slot is already booked for this doctor. Please choose another time.",
        available: false
      });
    }

    // Proceed to create the booking
    const newAppointment = {
      patientName,
      phoneNumber: phoneNumber || null,
      date: appointmentDate,
      timeSlot,
      clinicId,
      doctorId,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const docRef = await appointmentsRef.add(newAppointment);

    // Automatically save or update the patient in the 'patients' collection
    if (phoneNumber) {
      const sanitizedPhone = phoneNumber.replace(/[^0-9+]/g, '');
      if (sanitizedPhone) {
        await db.collection("patients").doc(sanitizedPhone).set({
          patientName,
          phoneNumber: sanitizedPhone,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      }
    }

    return res.status(200).json({
      message: `Appointment successfully booked for ${patientName} at ${timeSlot} on ${appointmentDate}.`,
      bookingId: docRef.id
    });

  } catch (error) {
    console.error("Error booking appointment:", error);
    return res.status(500).json({ error: "Failed to book appointment due to an internal error." });
  }
};

module.exports = {
  bookAppointment
};
