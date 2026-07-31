const authService = require("../services/authService");
const asyncHandler = require("../middleware/asyncHandler");
const getCookieOptions = require("../utils/cookieOptions");


/*
|--------------------------------------------------------------------------
| Signup
|--------------------------------------------------------------------------
*/

const signup = asyncHandler(async (req, res) => {

    const result = await authService.signup(req.body);

    res.status(200).json({
        success: true,
        message: result.message,
        verificationToken: result.verificationToken
    });

});



/*
|--------------------------------------------------------------------------
| Verify Signup OTP
|--------------------------------------------------------------------------
*/

const verifySignupOTP = asyncHandler(async (req, res) => {

    const result = await authService.verifySignupOTP(req.body);

    res.cookie("token", result.token, getCookieOptions(true));

    res.status(200).json({
        success: true,
        message: result.message,
        user: result.user
    });

});



/*
|--------------------------------------------------------------------------
| Login
|--------------------------------------------------------------------------
*/

const login = asyncHandler(async (req, res) => {

    const result = await authService.login(req.body);

    res.cookie(
        "token",
        result.token,
        getCookieOptions(req.body.rememberMe !== false)
    );

    res.status(200).json({
        success: true,
        message: result.message,
        user: result.user
    });

});



/*
|--------------------------------------------------------------------------
| Logout
|--------------------------------------------------------------------------
*/

const logout = asyncHandler(async (req, res) => {

    const { maxAge, ...clearOptions } = getCookieOptions();

    res.clearCookie("token", clearOptions);

    res.status(200).json({
        success: true,
        message: "Logged out successfully."
    });

});



/*
|--------------------------------------------------------------------------
| Forgot Password
|--------------------------------------------------------------------------
*/

const forgotPassword = asyncHandler(async (req, res) => {

    const result = await authService.forgotPassword(req.body);

    res.status(200).json({
        success: true,
        message: result.message,
        verificationToken: result.verificationToken
    });

});



/*
|--------------------------------------------------------------------------
| Verify Reset OTP
|--------------------------------------------------------------------------
*/

const verifyResetOTP = asyncHandler(async (req, res) => {

    const result = await authService.verifyResetOTP(req.body);

    res.status(200).json({
        success: true,
        message: result.message,
        verificationToken: result.verificationToken
    });

});



/*
|--------------------------------------------------------------------------
| Reset Password
|--------------------------------------------------------------------------
*/

const resetPassword = asyncHandler(async (req, res) => {

    const result = await authService.resetPassword(req.body);

    res.status(200).json({
        success: true,
        message: result.message
    });

});



/*
|--------------------------------------------------------------------------
| Current User
|--------------------------------------------------------------------------
*/

const getCurrentUser = asyncHandler(async (req, res) => {

    const user = await authService.getCurrentUser(req.user.id);

    res.status(200).json({
        success: true,
        user
    });

});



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
