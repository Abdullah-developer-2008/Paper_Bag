/**
 * ==========================================
 * API Origin Resolver
 * ==========================================
 * Production (Vercel, or any non-local host): the backend is served from
 * the same origin as the frontend (see vercel.json rewrites), so API calls
 * stay same-origin — no hardcoded backend URL needed.
 * Local development: if the frontend is being served BY the backend itself
 * (visiting http://localhost:5000/ directly), stay same-origin too. If it's
 * opened from anywhere else locally (e.g. VS Code Live Server on :5500),
 * fall back to the known local backend address.
 */
window.API_ORIGIN = (() => {

    const { hostname, port } = window.location;
    const isLocalHost = hostname === "localhost" || hostname === "127.0.0.1";

    if (!isLocalHost) {
        return "";
    }

    if (port === "5000") {
        return "";
    }

    return "http://localhost:5000";

})();


/**
 * ==========================================
 * Authentication API
 * ==========================================
 */

window.AuthAPI = (() => {

    const BASE_URL = `${window.API_ORIGIN}/api/auth`;

    /**
     * Generic Request
     */
    const request = async (
        endpoint,
        method = "GET",
        body = null
    ) => {

        const options = {
            method,
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            }
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        let response;

        try {

            response = await fetch(
                `${BASE_URL}${endpoint}`,
                options
            );

        } catch (networkError) {

            throw new Error(
                "Unable to reach the server. Please check your connection."
            );

        }

        const data = await response.json();

        if (!response.ok) {

            const requestError = new Error(
                data.message || "Something went wrong."
            );

            // Field-level validation errors from validationMiddleware.js
            // (e.g. [{ field: "password", message: "..." }]), if present.
            requestError.fields = data.errors || null;

            throw requestError;

        }

        return data;

    };

    /**
     * Signup
     */
    const signup = (data) =>
        request(
            "/signup",
            "POST",
            data
        );

    /**
     * Verify Signup OTP
     */
    const verifySignupOTP = (data) =>
        request(
            "/verify-signup-otp",
            "POST",
            data
        );

    /**
     * Login
     */
    const login = (data) =>
        request(
            "/login",
            "POST",
            data
        );

    /**
     * Logout
     */
    const logout = () =>
        request(
            "/logout",
            "POST"
        );

    /**
     * Current User
     */
    const me = () =>
        request(
            "/me"
        );

    /**
     * Forgot Password
     */
    const forgotPassword = (data) =>
        request(
            "/forgot-password",
            "POST",
            data
        );

    /**
     * Verify Reset OTP
     */
    const verifyResetOTP = (data) =>
        request(
            "/verify-reset-otp",
            "POST",
            data
        );

    /**
     * Reset Password
     */
    const resetPassword = (data) =>
        request(
            "/reset-password",
            "POST",
            data
        );

    return {

        signup,
        verifySignupOTP,
        login,
        logout,
        me,
        forgotPassword,
        verifyResetOTP,
        resetPassword

    };

})();


/**
 * ==========================================
 * Contact API
 * ==========================================
 */

window.ContactAPI = (() => {

    const submit = async (data) => {

        let response;

        try {

            response = await fetch(`${window.API_ORIGIN}/api/contact`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });

        } catch (networkError) {

            throw new Error(
                "Unable to reach the server. Please check your connection."
            );

        }

        const result = await response.json();

        if (!response.ok) {

            throw new Error(
                result.message || "Something went wrong."
            );

        }

        return result;

    };

    return { submit };

})();
