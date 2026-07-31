/**
 * ==========================================
 * Authentication Controller
 * ==========================================
 */

window.Auth = (() => {

    let signupVerificationToken = "";
    let resetVerificationToken = "";

    /**
     * Maps backend field-validation errors (from validationMiddleware.js,
     * e.g. { field: "password", message: "..." }) onto the matching
     * on-screen field error span for a given form, so the user sees exactly
     * what's wrong instead of a generic "Validation failed." toast.
     * Returns true if at least one error was applied to a field.
     */
    const applyServerErrors = (error, fieldMap) => {

        if (!Array.isArray(error.fields) || error.fields.length === 0) {
            return false;
        }

        let applied = false;

        error.fields.forEach(({ field, message }) => {

            const spanId = fieldMap[field];

            if (spanId) {
                AuthHelpers.showFieldError(spanId, message);
                applied = true;
            }

        });

        return applied;

    };

    /**
     * ===============================
     * Login
     * ===============================
     */

    const login = async () => {

        const email =
            AuthHelpers.getValue("authEmail");

        const password =
            AuthHelpers.getValue("authPassword");

        const rememberMe =
            document.getElementById("rememberMe")?.checked ?? true;

        const valid =
            AuthValidation.validateLogin({
                email,
                password
            });

        if (!valid) return;

        const button =
            document.getElementById("submitAuthBtn");

        try {

            AuthUI.loading(
                button,
                "Logging in...",
                true
            );

            const response =
                await AuthAPI.login({
                    email,
                    password,
                    rememberMe
                });

            AuthUI.loading(
                button,
                "",
                false
            );

            // Admin accounts skip the normal site entirely and land on the
            // admin dashboard instead.
            if (response.user.role === "admin") {

                AuthUI.toast(
                    "Welcome back, admin. Redirecting...",
                    "success"
                );

                setTimeout(() => {
                    window.location.href = "./admin.html";
                }, 800);

                return;

            }

            AuthSession.setUser(
                response.user
            );

            AuthUI.toast(
                "Login successful.",
                "success"
            );

            setTimeout(() => {

                AuthUI.close();

            }, 1000);

        }

        catch (error) {

            AuthUI.loading(
                button,
                "",
                false
            );

            const handled = applyServerErrors(error, {
                email: "emailError",
                password: "passwordError"
            });

            if (!handled) {

                AuthUI.toast(
                    error.message,
                    "error"
                );

            }

        }

    };

    /**
     * ===============================
     * Signup
     * ===============================
     */

    const signup = async () => {

        const fullName =
            AuthHelpers.getValue("authName");

        const email =
            AuthHelpers.getValue("authEmail");

        const password =
            AuthHelpers.getValue("authPassword");

        const confirmPassword =
            AuthHelpers.getValue("authConfirmPassword");

        const valid =
            AuthValidation.validateSignup({

                fullName,

                email,

                password,

                confirmPassword

            });

        if (!valid) return;

        const button =
            document.getElementById("submitAuthBtn");

        try {

            AuthUI.loading(
                button,
                "Creating...",
                true
            );

            const response =
                await AuthAPI.signup({

                    fullName,

                    email,

                    password

                });

            signupVerificationToken =
                response.verificationToken;

            AuthUI.loading(
                button,
                "",
                false
            );

            AuthUI.toast(
                "Verification code sent.",
                "success"
            );

            AuthUI.showSignupOTP();

        }

        catch (error) {

            AuthUI.loading(
                button,
                "",
                false
            );

            const handled = applyServerErrors(error, {
                fullName: "nameError",
                email: "emailError",
                password: "passwordError",
                confirmPassword: "confirmPasswordError"
            });

            if (!handled) {

                AuthUI.toast(
                    error.message,
                    "error"
                );

            }

        }

    };

    /**
     * ===============================
     * Verify Signup OTP
     * ===============================
     */

    const verifySignupOTP = async () => {

        const otp =
            AuthHelpers.getValue(
                "signupOtpCode"
            );

        if (otp.length !== 6) {

            return AuthUI.toast(
                "Enter valid OTP.",
                "error"
            );

        }

        const button =
            document.querySelector(
                "#signupOtpForm button[type='submit']"
            );

        try {

            AuthUI.loading(
                button,
                "Verifying...",
                true
            );

            const response =
                await AuthAPI.verifySignupOTP({

                    verificationToken:
                        signupVerificationToken,

                    otp

                });

            AuthUI.loading(
                button,
                "",
                false
            );

            AuthSession.setUser(
                response.user
            );

            AuthUI.toast(
                "Account verified.",
                "success"
            );

            setTimeout(() => {

                AuthUI.close();

            }, 1200);

        }

        catch (error) {

            AuthUI.loading(
                button,
                "",
                false
            );

            const handled = applyServerErrors(error, {
                otp: "signupOtpError"
            });

            if (!handled) {

                AuthUI.toast(
                    error.message,
                    "error"
                );

            }

        }

    };

    /**
     * ===============================
     * Forgot Password - Step 1: Request OTP
     * ===============================
     */

    const forgotPassword = async () => {

        AuthHelpers.clearErrors();

        const email =
            AuthHelpers.getValue("forgotEmail");

        const emailError =
            AuthValidation.validateEmail(email);

        if (emailError) {

            AuthHelpers.showFieldError(
                "forgotEmailError",
                emailError
            );

            return;

        }

        const button =
            document.querySelector(
                "#forgotPasswordForm button[type='submit']"
            );

        try {

            AuthUI.loading(
                button,
                "Sending...",
                true
            );

            const response =
                await AuthAPI.forgotPassword({ email });

            resetVerificationToken =
                response.verificationToken;

            AuthUI.loading(
                button,
                "",
                false
            );

            AuthUI.toast(
                "Reset code sent to your email.",
                "success"
            );

            AuthUI.showResetOtpForm();

        }

        catch (error) {

            AuthUI.loading(
                button,
                "",
                false
            );

            const handled = applyServerErrors(error, {
                email: "forgotEmailError"
            });

            if (!handled) {

                AuthUI.toast(
                    error.message,
                    "error"
                );

            }

        }

    };

    /**
     * ===============================
     * Forgot Password - Step 2: Verify OTP
     * ===============================
     */

    const verifyResetOTP = async () => {

        AuthHelpers.clearErrors();

        const otp =
            AuthHelpers.getValue("resetOtpCode");

        if (otp.length !== 6) {

            return AuthUI.toast(
                "Enter valid OTP.",
                "error"
            );

        }

        const button =
            document.querySelector(
                "#resetOtpForm button[type='submit']"
            );

        try {

            AuthUI.loading(
                button,
                "Verifying...",
                true
            );

            const response =
                await AuthAPI.verifyResetOTP({

                    verificationToken:
                        resetVerificationToken,

                    otp

                });

            resetVerificationToken =
                response.verificationToken;

            AuthUI.loading(
                button,
                "",
                false
            );

            AuthUI.toast(
                "Code verified.",
                "success"
            );

            AuthUI.showResetPasswordPanel();

        }

        catch (error) {

            AuthUI.loading(
                button,
                "",
                false
            );

            const handled = applyServerErrors(error, {
                otp: "resetOtpError"
            });

            if (!handled) {

                AuthUI.toast(
                    error.message,
                    "error"
                );

            }

        }

    };

    /**
     * ===============================
     * Forgot Password - Step 3: Set New Password
     * ===============================
     */

    const resetPassword = async () => {

        AuthHelpers.clearErrors();

        const password =
            AuthHelpers.getValue("resetPassword1");

        const confirmPassword =
            AuthHelpers.getValue("resetPassword2");

        const passwordError =
            AuthValidation.validatePassword(password);

        if (passwordError) {

            AuthHelpers.showFieldError(
                "resetPassword1Error",
                passwordError
            );

            return;

        }

        const confirmError =
            AuthValidation.validateConfirmPassword(
                password,
                confirmPassword
            );

        if (confirmError) {

            AuthHelpers.showFieldError(
                "resetPassword2Error",
                confirmError
            );

            return;

        }

        const button =
            document.querySelector(
                "#resetPasswordForm button[type='submit']"
            );

        try {

            AuthUI.loading(
                button,
                "Saving...",
                true
            );

            await AuthAPI.resetPassword({

                verificationToken:
                    resetVerificationToken,

                password,

                confirmPassword

            });

            resetVerificationToken = "";

            AuthUI.loading(
                button,
                "",
                false
            );

            AuthUI.toast(
                "Password reset successfully. Please login.",
                "success"
            );

            AuthUI.showAuthForm("login");

        }

        catch (error) {

            AuthUI.loading(
                button,
                "",
                false
            );

            const handled = applyServerErrors(error, {
                password: "resetPassword1Error",
                confirmPassword: "resetPassword2Error"
            });

            if (!handled) {

                AuthUI.toast(
                    error.message,
                    "error"
                );

            }

        }

    };

    /**
     * ===============================
     * Events
     * ===============================
     */

    const bindEvents = () => {

        const authForm =
            document.getElementById(
                "authForm"
            );

        if (authForm) {

            authForm.addEventListener(
                "submit",
                e => {

                    e.preventDefault();

                    if (AuthUI.isSignupMode) {

                        signup();

                    }

                    else {

                        login();

                    }

                }
            );

        }

        const otpForm =
            document.getElementById(
                "signupOtpForm"
            );

        if (otpForm) {

            otpForm.addEventListener(
                "submit",
                e => {

                    e.preventDefault();

                    verifySignupOTP();

                }
            );

        }

        const forgotForm =
            document.getElementById("forgotPasswordForm");

        if (forgotForm) {

            forgotForm.addEventListener(
                "submit",
                e => {

                    e.preventDefault();

                    forgotPassword();

                }
            );

        }

        const resetOtpForm =
            document.getElementById("resetOtpForm");

        if (resetOtpForm) {

            resetOtpForm.addEventListener(
                "submit",
                e => {

                    e.preventDefault();

                    verifyResetOTP();

                }
            );

        }

        const resetPasswordForm =
            document.getElementById("resetPasswordForm");

        if (resetPasswordForm) {

            resetPasswordForm.addEventListener(
                "submit",
                e => {

                    e.preventDefault();

                    resetPassword();

                }
            );

        }

        AuthUI.bindLogout(() => {

            AuthSession.logout();

        });

    };

    /**
     * ===============================
     * Init
     * ===============================
     */

    const init = async () => {

        AuthUI.init();

        bindEvents();

        await AuthSession.check();

    };

    return {

        init

    };

})();
