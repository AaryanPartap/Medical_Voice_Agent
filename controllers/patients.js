const { db } = require("../config/firebase");

const verifyPatient = async (req, res) => {
  try {
    // Vapi nests tool parameters in message.toolCalls[0].function.arguments
    let args = req.body || {};
    if (args.message?.toolCalls?.[0]?.function?.arguments) {
      args = args.message.toolCalls[0].function.arguments;
    }

    const { phoneNumber } = args;

    if (!phoneNumber) {
      return res.status(400).json({ error: "Missing required field: phoneNumber" });
    }

    if (!db) {
      return res.status(200).json({
        status: "not_found",
        message: "Warning: Firebase not connected. Returning mock not_found."
      });
    }

    // Clean phone number for reliable querying (assuming Vapi sends E.164 format)
    const sanitizedPhone = phoneNumber.replace(/[^0-9+]/g, '');

    // Query Firestore for patient by phone number
    const snapshot = await db.collection("patients")
      .where("phoneNumber", "==", sanitizedPhone)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return res.status(200).json({ status: "not_found" });
    }

    const patientData = snapshot.docs[0].data();

    return res.status(200).json({
      status: "found",
      patient: {
        patientName: patientData.patientName,
        dob: patientData.dob || null
      }
    });

  } catch (error) {
    console.error("Error verifying patient:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  verifyPatient
};
