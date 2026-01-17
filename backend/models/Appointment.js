import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  patientName: {
    type: String,
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  doctorName: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ["physiotherapist", "gynecologist", "cardiologist", "dentist", "general", "other"],
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  timeSlot: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ["scheduled", "completed", "cancelled"],
    default: "scheduled"
  },
  location: {
    type: String,
    default: "MediCheck Hospital"
  },
  notes: {
    type: String,
    default: ""
  }
}, { timestamps: true });

// Compound index to prevent double booking
appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1, status: 1 });

export default mongoose.model("Appointment", appointmentSchema);
