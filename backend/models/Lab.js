import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['male', 'female', 'other'], required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  contact: { type: String, required: true },
  password: { type: String, required: true },

  // Doctor-specific fields
  specialization: { type: String, required: true }, // e.g., cardiology
  experience: { type: Number, default: 0 }, // years of experience
  qualifications: [{ type: String }], // e.g., ["MBBS", "MD"]
  hospital: { type: String }, // associated hospital/clinic
  availability: [{ day: String, from: String, to: String }] // optional schedule
}, { timestamps: true });

const Doctor = mongoose.model('Doctor', doctorSchema);

export default Doctor;
