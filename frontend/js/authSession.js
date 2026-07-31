/**
 * ==========================================
 * Authentication Session
 * ==========================================
 */

window.AuthSession = (() => {

    let currentUser = null;

    /**
     * ==========================================
     * Check Current Session
     * ==========================================
     */

    const check = async () => {

        try {

            const response =
                await AuthAPI.me();

            if (!response.success) {

                dispatchAuthReady(false);
                return false;

            }

            currentUser = response.user;

            AuthUI.renderUser(
                currentUser
            );

            dispatchAuthReady(true);
            return true;

        }

        catch (error) {

            currentUser = null;

            dispatchAuthReady(false);
            return false;

        }

    };

    /**
     * ==========================================
     * Auth Ready Event
     * ==========================================
     * Fired once the initial session check has resolved (whether logged in
     * or not), so other modules (e.g. the cart) that need to know the login
     * state on page load don't have to race DOMContentLoaded against this
     * async check.
     */

    const dispatchAuthReady = (loggedIn) => {

        window.dispatchEvent(
            new CustomEvent("auth:ready", { detail: { loggedIn } })
        );

    };

    /**
     * ==========================================
     * Save User
     * ==========================================
     */

    const setUser = user => {

        currentUser = user;

        AuthUI.renderUser(user);

        dispatchAuthReady(true);

    };

    /**
     * ==========================================
     * Get User
     * ==========================================
     */

    const getUser = () => {

        return currentUser;

    };

    /**
     * ==========================================
     * Logout
     * ==========================================
     */

    const logout = async () => {

        try {

            await AuthAPI.logout();

        }

        catch (error) {

            console.error(error);

        }

        currentUser = null;

        window.location.reload();

    };

    /**
     * ==========================================
     * Is Logged In
     * ==========================================
     */

    const isLoggedIn = () => {

        return currentUser !== null;

    };

    return {

        check,

        setUser,

        getUser,

        logout,

        isLoggedIn

    };

})();