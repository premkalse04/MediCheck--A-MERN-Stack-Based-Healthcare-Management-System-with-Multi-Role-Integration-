import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["patient", "doctor", "lab", "store", "admin"],
    required: true,
  },
  isActive: { type: Boolean, default: true },

  // Admin/Doctor specific fields
  approvalStatus: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "approved"
  },
  category: {
    type: String,
    enum: ["general", "cardiologist", "gynecologist", "dentist", "physiotherapist", "other"],
  },

  // Login tracking
  lastLoginAt: { type: Date },
  loginAttempts: { type: Number, default: 0 },

  // Doctor profile fields
  experience: { type: Number },
  qualifications: { type: String },
  bio: { type: String },
  phone: { type: String },
  avatar: { type: String },

  // Availability for doctors
  availability: [{
    day: String,
    slots: [String]
  }]
}, { timestamps: true });

// hash password
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Set default approval status based on role
userSchema.pre("save", function (next) {
  if (this.isNew) {
    // Doctors need approval, others are auto-approved
    if (this.role === 'doctor') {
      this.approvalStatus = 'pending';
    } else {
      this.approvalStatus = 'approved';
    }
  }
  next();
});

// compare password
userSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.password);
};

// toPublicJSON - remove password from response
userSchema.methods.toPublicJSON = function () {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

export default mongoose.model("User", userSchema);
