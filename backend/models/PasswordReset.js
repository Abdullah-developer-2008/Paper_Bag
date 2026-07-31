const mongoose = require("mongoose");

const passwordResetSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            index: true,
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

// Automatically delete after 15 minutes
passwordResetSchema.index(
    { createdAt: 1 },
    {
        expireAfterSeconds: 900,
    }
);

module.exports = mongoose.model("PasswordReset", passwordResetSchema);