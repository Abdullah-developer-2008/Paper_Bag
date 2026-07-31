/**
 * ==========================================
 * Authentication Validation
 * ==========================================
 */

window.AuthValidation = (() => {

    const emailRegex =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

    /**
     * Validate Email
     */
    const validateEmail = (email) => {

        if (!email) {
            return "Email is required.";
        }

        if (!emailRegex.test(email)) {
            return "Please enter a valid email address.";
        }

        return null;

    };

    /**
     * Validate Full Name
     */
    const validateFullName = (fullName) => {

        if (!fullName) {
            return "Full name is required.";
        }

        if (fullName.length < 3) {
            return "Full name must be at least 3 characters.";
        }

        if (fullName.length > 100) {
            return "Full name is too long.";
        }

        return null;

    };

    /**
     * Validate Password
     */
    const validatePassword = (password) => {

        if (!password) {
            return "Password is required.";
        }

        if (!passwordRegex.test(password)) {

            return "Password must contain at least 8 characters, uppercase, lowercase, number and special character.";

        }

        return null;

    };

    /**
     * Confirm Password
     */
    const validateConfirmPassword = (
        password,
        confirmPassword
    ) => {

        if (!confirmPassword) {
            return "Please confirm your password.";
        }

        if (password !== confirmPassword) {
            return "Passwords do not match.";
        }

        return null;

    };

    /**
     * Signup Validation
     */
    const validateSignup = (data) => {

        AuthHelpers.clearErrors();

        let valid = true;

        const fullNameError =
            validateFullName(data.fullName);

        if (fullNameError) {

            AuthHelpers.showFieldError(
                "nameError",
                fullNameError
            );

            valid = false;

        }

        const emailError =
            validateEmail(data.email);

        if (emailError) {

            AuthHelpers.showFieldError(
                "emailError",
                emailError
            );

            valid = false;

        }

        const passwordError =
            validatePassword(data.password);

        if (passwordError) {

            AuthHelpers.showFieldError(
                "passwordError",
                passwordError
            );

            valid = false;

        }

        const confirmError =
            validateConfirmPassword(
                data.password,
                data.confirmPassword
            );

        if (confirmError) {

            AuthHelpers.showFieldError(
                "confirmPasswordError",
                confirmError
            );

            valid = false;

        }

        return valid;

    };

    /**
     * Login Validation
     */
    const validateLogin = (data) => {

        AuthHelpers.clearErrors();

        let valid = true;

        const emailError =
            validateEmail(data.email);

        if (emailError) {

            AuthHelpers.showFieldError(
                "emailError",
                emailError
            );

            valid = false;

        }

        if (!data.password) {

            AuthHelpers.showFieldError(
                "passwordError",
                "Password is required."
            );

            valid = false;

        }

        return valid;

    };

    return {

        validateEmail,
        validatePassword,
        validateFullName,
        validateConfirmPassword,
        validateSignup,
        validateLogin

    };

})();