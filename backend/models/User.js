const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: [true, "Full name is required"],
            trim: true,
            minlength: 3,
            maxlength: 100,
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            index: true,
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: 8,
            select: false,
        },

        emailVerified: {
            type: Boolean,
            default: true,
        },

        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user",
        },

        profileInitial: {
            type: String,
            default: "",
        },

        lastLogin: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

// Generate profile initial before saving
userSchema.pre("save", function (next) {
    if (this.isModified("fullName")) {
        this.profileInitial = this.fullName
            .trim()
            .charAt(0)
            .toUpperCase();
    }

    next();
});

// Hide sensitive fields when converting to JSON
userSchema.methods.toJSON = function () {
    const user = this.toObject();

    delete user.password;

    return user;
};

module.exports = mongoose.model("User", userSchema);