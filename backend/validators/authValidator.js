const { body } = require("express-validator");
const { SPECIAL_CHAR_REGEX } = require("../utils/passwordPolicy");


// Signup Validation
const signupValidation = [

    body("fullName")
        .trim()
        .notEmpty()
        .withMessage("Full name is required.")
        .isLength({ min: 3, max: 100 })
        .withMessage("Full name must be between 3 and 100 characters."),


    body("email")
        .trim()
        .normalizeEmail()
        .isEmail()
        .withMessage("Please enter a valid email address."),


    body("password")
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters.")
        .matches(/[A-Z]/)
        .withMessage("Password must contain an uppercase letter.")
        .matches(/[a-z]/)
        .withMessage("Password must contain a lowercase letter.")
        .matches(/[0-9]/)
        .withMessage("Password must contain a number.")
        .matches(SPECIAL_CHAR_REGEX)
        .withMessage("Password must contain a special character.")

];



// Login Validation
const loginValidation = [

    body("email")
        .trim()
        .normalizeEmail()
        .isEmail()
        .withMessage("Please enter a valid email address."),


    body("password")
        .notEmpty()
        .withMessage("Password is required.")

];



// OTP Validation
const otpValidation = [

    body("verificationToken")
        .notEmpty()
        .withMessage("Verification token is required."),


    body("otp")
        .notEmpty()
        .withMessage("OTP is required.")
        .isLength({ min: 6, max: 6 })
        .withMessage("OTP must be 6 digits.")

];



// Forgot Password Validation
const forgotPasswordValidation = [

    body("email")
        .trim()
        .normalizeEmail()
        .isEmail()
        .withMessage("Please enter a valid email address.")

];



// Reset Password Validation
const resetPasswordValidation = [

    body("verificationToken")
        .notEmpty()
        .withMessage("Verification token is required."),


    body("password")
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters.")
        .matches(/[A-Z]/)
        .withMessage("Password must contain an uppercase letter.")
        .matches(/[a-z]/)
        .withMessage("Password must contain a lowercase letter.")
        .matches(/[0-9]/)
        .withMessage("Password must contain a number.")
        .matches(SPECIAL_CHAR_REGEX)
        .withMessage("Password must contain a special character."),


    body("confirmPassword")
        .custom((value, { req }) => {

            if (value !== req.body.password) {
                throw new Error(
                    "Passwords do not match."
                );
            }

            return true;
        })

];


module.exports = {
    signupValidation,
    loginValidation,
    otpValidation,
    forgotPasswordValidation,
    resetPasswordValidation
};