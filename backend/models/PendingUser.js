const mongoose = require("mongoose");

const pendingUserSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            unique: true,
            index: true,
        },

        passwordHash: {
            type: String,
            required: true,
            select: false,
        },

        otp: {
            type: String,
            required: true,
            select: false,
        },

        otpExpiry: {
            type: Date,
            required: true,
        },

        verificationToken: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

pendingUserSchema.index(
    { createdAt: 1 },
    { expireAfterSeconds: 900 }
);

module.exports = mongoose.model("PendingUser", pendingUserSchema);