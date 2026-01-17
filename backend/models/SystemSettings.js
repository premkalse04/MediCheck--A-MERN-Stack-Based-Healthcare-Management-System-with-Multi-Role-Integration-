import mongoose from "mongoose";

const systemSettingsSchema = new mongoose.Schema({
    key: {
        type: String,
        required: true,
        unique: true
    },
    value: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    description: {
        type: String,
        default: ""
    },
    category: {
        type: String,
        enum: ["general", "otp", "email", "security", "maintenance"],
        default: "general"
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
}, { timestamps: true });

// Create default settings
systemSettingsSchema.statics.getDefaults = function () {
    return [
        { key: 'otp_expiry_minutes', value: 5, description: 'OTP expiration time in minutes', category: 'otp' },
        { key: 'max_otp_attempts', value: 3, description: 'Maximum OTP verification attempts', category: 'otp' },
        { key: 'maintenance_mode', value: false, description: 'Enable/disable maintenance mode', category: 'maintenance' },
        { key: 'maintenance_message', value: 'System is under maintenance', description: 'Message shown during maintenance', category: 'maintenance' },
        { key: 'appointment_reminder_hours', value: 24, description: 'Send appointment reminder before (hours)', category: 'general' },
        { key: 'max_appointments_per_day', value: 20, description: 'Maximum appointments per doctor per day', category: 'general' },
        { key: 'session_timeout_minutes', value: 60, description: 'Session timeout in minutes', category: 'security' },
        { key: 'login_lockout_attempts', value: 5, description: 'Login attempts before lockout', category: 'security' }
    ];
};

export default mongoose.model("SystemSettings", systemSettingsSchema);
