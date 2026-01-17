import mongoose from "mongoose";

const patientSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  age: Number,
  gender: String,
  contact: String,
  medicalHistory: [],
  reports: [],
  appointments: [],
  nextCheckup: String,
}, { timestamps: true });

export default mongoose.model("Patient", patientSchema);
