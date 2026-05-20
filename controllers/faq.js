const { db } = require("../config/firebase");

const getClinicInfo = async (req, res) => {
  try {
    // Vapi nests tool parameters in message.toolCalls[0].function.arguments
    let args = req.body || {};
    if (args.message?.toolCalls?.[0]?.function?.arguments) {
      args = args.message.toolCalls[0].function.arguments;
    }

    const clinicId = args?.clinicId || req.query?.clinicId || "clinic-1";

    if (!db) {
      return res.status(200).json({
        clinicInfo: {
          hours: "9 AM to 5 PM, Monday to Friday",
          parking: "Free parking available at the back of the clinic.",
          insurance: "We accept Medicare, Bupa, and Medibank."
        },
        message: "Warning: Firebase not connected. Showing mock clinic info."
      });
    }

    // Query Firestore for clinic info
    const doc = await db.collection("clinic_info").doc(clinicId).get();

    if (!doc.exists) {
      return res.status(404).json({ error: "Clinic info not found." });
    }

    return res.status(200).json({
      clinicId: clinicId,
      clinicInfo: doc.data()
    });

  } catch (error) {
    console.error("Error fetching clinic info:", error);
    return res.status(500).json({ error: "Failed to fetch clinic info" });
  }
};

module.exports = {
  getClinicInfo
};
