const express = require("express");

const router = express.Router();

const authController = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

const {
    signupValidation,
    loginValidation,
    otpValidation,
    forgotPasswordValidation,
    resetPasswordValidation
} = require("../validators/authValidator");

const validationMiddleware = require("../middleware/validationMiddleware");



/*
|--------------------------------------------------------------------------
| Signup
|--------------------------------------------------------------------------
*/

router.post(
    "/signup",
    signupValidation,
    validationMiddleware,
    authController.signup
);



/*
|--------------------------------------------------------------------------
| Verify Signup OTP
|--------------------------------------------------------------------------
*/

router.post(
    "/verify-signup-otp",
    otpValidation,
    validationMiddleware,
    authController.verifySignupOTP
);



/*
|--------------------------------------------------------------------------
| Login
|--------------------------------------------------------------------------
*/

router.post(
    "/login",
    loginValidation,
    validationMiddleware,
    authController.login
);



/*
|--------------------------------------------------------------------------
| Logout
|--------------------------------------------------------------------------
*/

router.post(
    "/logout",
    authController.logout
);



/*
|--------------------------------------------------------------------------
| Forgot Password
|--------------------------------------------------------------------------
*/

router.post(
    "/forgot-password",
    forgotPasswordValidation,
    validationMiddleware,
    authController.forgotPassword
);



/*
|--------------------------------------------------------------------------
| Verify Reset OTP
|--------------------------------------------------------------------------
*/

router.post(
    "/verify-reset-otp",
    otpValidation,
    validationMiddleware,
    authController.verifyResetOTP
);



/*
|--------------------------------------------------------------------------
| Reset Password
|--------------------------------------------------------------------------
*/

router.post(
    "/reset-password",
    resetPasswordValidation,
    validationMiddleware,
    authController.resetPassword
);



/*
|--------------------------------------------------------------------------
| Current User
|--------------------------------------------------------------------------
*/

router.get(
    "/me",
    authMiddleware,
    authController.getCurrentUser
);



module.exports = router;