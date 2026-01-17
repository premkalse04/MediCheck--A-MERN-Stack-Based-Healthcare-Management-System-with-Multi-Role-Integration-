import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const otpSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    otp: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ["registration", "login", "password_reset"],
        required: true
    },
    attempts: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ["pending", "verified", "expired"],
        default: "pending"
    },
    // Store temp user data for registration
    tempUserData: {
        name: String,
        password: String,
        role: String
    },
    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 } // TTL index - auto-delete when expired
    }
}, { timestamps: true });

// Index for quick lookups
otpSchema.index({ email: 1, type: 1, status: 1 });

// Generate 6-digit OTP
otpSchema.statics.generateOTP = function () {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Hash OTP before saving
otpSchema.pre("save", async function (next) {
    if (!this.isModified("otp")) return next();

    // Only hash if it's not already hashed (length check)
    if (this.otp.length === 6) {
        this.otp = await bcrypt.hash(this.otp, 10);
    }
    next();
});

// Compare OTP
otpSchema.methods.compareOTP = async function (candidateOTP) {
    return bcrypt.compare(candidateOTP, this.otp);
};

// Check if OTP is expired
otpSchema.methods.isExpired = function () {
    return new Date() > this.expiresAt;
};

// Check if max attempts reached
otpSchema.methods.maxAttemptsReached = function () {
    return this.attempts >= 3;
};

export default mongoose.model("Otp", otpSchema);
