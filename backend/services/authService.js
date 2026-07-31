const bcrypt = require("bcrypt");
const crypto = require("crypto");
const hashToken = require("../utils/hashToken");
const User = require("../models/User");
const PendingUser = require("../models/PendingUser");

const generateOTP = require("../utils/generateOTP");
const generateJWT = require("../utils/generateJWT");
const generateVerificationToken = require("../utils/generateVerificationToken");
const PasswordReset = require("../models/PasswordReset");
const { STRONG_PASSWORD_REGEX, STRONG_PASSWORD_MESSAGE } = require("../utils/passwordPolicy");

const { sendOTPEmail } = require("./emailService");

/**
 * Send Signup OTP
 */
const signup = async ({ fullName, email, password }) => {
    // Check if a verified user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new Error("Email already exists.");
    }

    // Remove any previous pending signup for this email
    await PendingUser.deleteOne({ email });

    // Hash the user's password
    const passwordHash = await bcrypt.hash(password, 12);

    // Generate a 6-digit OTP
    const otp = generateOTP();

    // Hash the OTP before storing
    const hashedOTP = await bcrypt.hash(otp, 10);

    // Generate a secure verification token
    const verificationToken = generateVerificationToken();

    // Hash the verification token before storing
    const hashedVerificationToken = hashToken(verificationToken);

    // OTP expires in 10 minutes
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    // Save pending signup
    await PendingUser.create({
        fullName,
        email,
        passwordHash,
        otp: hashedOTP,
        otpExpiry,
        verificationToken: hashedVerificationToken,
    });

    // Send OTP email
    await sendOTPEmail(email, fullName, otp);

    // Return the raw verification token to the frontend
    return {
        message: "OTP sent successfully.",
        verificationToken,
    };
};

/**
 * Verify Signup OTP
 */
const verifySignupOTP = async ({ verificationToken, otp }) => {
    if (!verificationToken || !otp) {
        throw new Error("Verification token and OTP are required.");
    }

    // Hash the verification token received from the frontend
    const hashedVerificationToken = hashToken(verificationToken);

    // Find pending signup
    const pendingUser = await PendingUser.findOne({
        verificationToken: hashedVerificationToken,
    }).select("+passwordHash +otp");

    if (!pendingUser) {
        throw new Error("Invalid verification request.");
    }

    // Check OTP expiry
    if (pendingUser.otpExpiry < new Date()) {
        await PendingUser.deleteOne({ _id: pendingUser._id });

        throw new Error("OTP has expired.");
    }

    // Verify OTP
    const isOTPValid = await bcrypt.compare(
        otp,
        pendingUser.otp
    );

    if (!isOTPValid) {
        throw new Error("Invalid OTP.");
    }

    // Check if account was already created
    const existingUser = await User.findOne({
        email: pendingUser.email,
    });

    if (existingUser) {
        await PendingUser.deleteOne({ _id: pendingUser._id });

        throw new Error("Email already exists.");
    }

    // Create verified user
    const user = await User.create({
        fullName: pendingUser.fullName,
        email: pendingUser.email,
        password: pendingUser.passwordHash,
        emailVerified: true,
    });

    // Remove temporary signup
    await PendingUser.deleteOne({
        _id: pendingUser._id,
    });

    // Generate JWT
    const token = generateJWT(user);

    // Remove sensitive data
    const userData = user.toObject();
    delete userData.password;

    return {
        message: "Account verified successfully.",
        token,
        user: userData,
    };
};

/**
 * Login
 */
const login = async ({ email, password }) => {

    if (!email || !password) {
        throw new Error("Email and password are required.");
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
        throw new Error("Invalid email or password.");
    }

    // Extra security check
    if (!user.emailVerified) {
        throw new Error("Please verify your email before logging in.");
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        throw new Error("Invalid email or password.");
    }

    user.lastLogin = new Date();

    await user.save();

    const token = generateJWT(user);

    const userData = user.toObject();
    delete userData.password;

    return {
        message: "Login successful.",
        token,
        user: userData
    };
};

/**
 * Logout
 */
const logout = async () => {

    return {
        success: true,
        message: "Logged out successfully."
    };

};

/**
 * Forgot Password
 */
const forgotPassword = async ({ email }) => {

    if (!email) {
        throw new Error("Email is required.");
    }

    // Check if user exists
    const user = await User.findOne({ email });

    if (!user) {
        throw new Error("No account found with this email.");
    }

    // Remove any previous password reset request
    await PasswordReset.deleteOne({ email });

    // Generate OTP
    const otp = generateOTP();

    // Hash OTP
    const hashedOTP = await bcrypt.hash(otp, 10);

    // Generate verification token
    const verificationToken = generateVerificationToken();

    // Hash verification token
    const hashedVerificationToken = hashToken(verificationToken);

    // OTP expires in 10 minutes
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    // Save reset request
    await PasswordReset.create({
        email,
        otp: hashedOTP,
        otpExpiry,
        verificationToken: hashedVerificationToken,
    });

    // Send OTP email
    await sendOTPEmail(
        email,
        user.fullName,
        otp
    );

    return {
        message: "Password reset OTP sent successfully.",
        verificationToken,
    };
};

/**
 * Verify Reset OTP
 */
const verifyResetOTP = async ({ verificationToken, otp }) => {

    if (!verificationToken || !otp) {
        throw new Error("Verification token and OTP are required.");
    }

    // Hash token received from frontend
    const hashedVerificationToken = hashToken(verificationToken);

    // Find password reset request
    const resetRequest = await PasswordReset
        .findOne({
            verificationToken: hashedVerificationToken,
        })
        .select("+otp");


    if (!resetRequest) {
        throw new Error("Invalid password reset request.");
    }


    // Check OTP expiry
    if (resetRequest.otpExpiry < new Date()) {

        await PasswordReset.deleteOne({
            _id: resetRequest._id,
        });

        throw new Error("OTP has expired.");
    }


    // Compare OTP
    const isOTPValid = await bcrypt.compare(
        otp,
        resetRequest.otp
    );


    if (!isOTPValid) {
        throw new Error("Invalid OTP.");
    }


    return {
        message: "OTP verified successfully.",
        verificationToken,
    };
};

/**
 * Reset Password
 */
const resetPassword = async ({
    verificationToken,
    password,
    confirmPassword
}) => {

    if (!verificationToken || !password || !confirmPassword) {
        throw new Error("All fields are required.");
    }


    if (password !== confirmPassword) {
        throw new Error("Passwords do not match.");
    }


    // Password validation
    if (!STRONG_PASSWORD_REGEX.test(password)) {
        throw new Error(STRONG_PASSWORD_MESSAGE);
    }


    // Hash token
    const hashedVerificationToken = hashToken(
        verificationToken
    );


    // Find reset request
    const resetRequest = await PasswordReset.findOne({
        verificationToken: hashedVerificationToken
    });


    if (!resetRequest) {
        throw new Error("Invalid password reset request.");
    }


    // Find user
    const user = await User.findOne({
        email: resetRequest.email
    });


    if (!user) {
        throw new Error("User account not found.");
    }


    // Hash new password
    const passwordHash = await bcrypt.hash(
        password,
        12
    );


    // Update password
    user.password = passwordHash;

    await user.save();


    // Remove reset request
    await PasswordReset.deleteOne({
        _id: resetRequest._id
    });


    return {
        message: "Password reset successfully."
    };
};

/**
 * Get Current User
 */
const getCurrentUser = async (userId) => {

    if (!userId) {
        throw new Error("Unauthorized.");
    }


    const user = await User.findById(userId);


    if (!user) {
        throw new Error("User not found.");
    }


    const userData = user.toObject();

    delete userData.password;


    return userData;
};
module.exports = {
    signup,
    verifySignupOTP,
    login,
    logout,
    forgotPassword,
    verifyResetOTP,
    resetPassword,
    getCurrentUser
};