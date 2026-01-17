import mongoose from "mongoose";

const blockedEntitySchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ["email", "ip"],
        required: true
    },
    value: {
        type: String,
        required: true
    },
    reason: {
        type: String,
        default: ""
    },
    blockedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    blockedByName: {
        type: String,
        required: true
    },
    expiresAt: {
        type: Date
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

// Index for quick lookups
blockedEntitySchema.index({ type: 1, value: 1 });
blockedEntitySchema.index({ isActive: 1 });

export default mongoose.model("BlockedEntity", blockedEntitySchema);
