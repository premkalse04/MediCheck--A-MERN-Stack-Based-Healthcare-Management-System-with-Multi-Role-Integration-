import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  specialization: String,
  experience: Number,
  qualifications: [String],
  hospital: String,
  availability: [{ day: String, from: String, to: String }],
}, { timestamps: true });

export default mongoose.model("Doctor", doctorSchema);

