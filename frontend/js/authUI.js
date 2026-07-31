/**
 * ==========================================
 * Authentication UI
 * ==========================================
 */

window.AuthUI = (() => {

    let isSignupMode = false;
    let toastTimer = null;
    let dropdownOutsideClickBound = false;

    const EYE_OPEN_SVG = `
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
    `;

    const EYE_CLOSED_SVG = `
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
    `;

    const elements = {

        modal: document.getElementById("auth-section"),
        container: document.querySelector("#auth-section .auth-container"),
        backdrop: document.getElementById("authBackdrop"),
        closeBtn: document.getElementById("closeAuthBtn"),
        openBtn: document.getElementById("openAuthBtn"),

        // Panels
        form: document.getElementById("authForm"),
        signupOtpForm: document.getElementById("signupOtpForm"),
        forgotPasswordForm: document.getElementById("forgotPasswordForm"),
        resetOtpForm: document.getElementById("resetOtpForm"),
        resetPasswordForm: document.getElementById("resetPasswordForm"),

        divider: document.querySelector("#auth-section .auth-divider"),
        modeFooter: document.querySelector("#auth-section .auth-form-panel > .auth-footer-toggle"),

        title: document.getElementById("auth-heading"),
        subtitle: document.getElementById("authSubtitle"),
        submitBtn: document.getElementById("submitAuthBtn"),
        toast: document.getElementById("authToast"),
        toggleBtn: document.getElementById("toggleAuthModeBtn"),
        toggleText: document.getElementById("toggleAuthText"),

        forgotPasswordBtn: document.getElementById("forgotPasswordBtn"),
        backToSignupBtn: document.getElementById("backToSignupBtn"),
        backToLoginFromForgotBtn: document.getElementById("backToLoginFromForgotBtn"),
        backToLoginFromResetOtpBtn: document.getElementById("backToLoginFromResetOtpBtn"),
        backToLoginFromResetPasswordBtn: document.getElementById("backToLoginFromResetPasswordBtn"),

        togglePasswordBtn: document.getElementById("togglePasswordBtn"),
        eyeIcon: document.getElementById("eyeIcon"),
        authPassword: document.getElementById("authPassword"),
        authConfirmPassword: document.getElementById("authConfirmPassword")

    };

    const allPanels = () => [
        elements.form,
        elements.signupOtpForm,
        elements.forgotPasswordForm,
        elements.resetOtpForm,
        elements.resetPasswordForm
    ];

    /**
     * Show a single panel, hide the rest. The Sign Up / Login switcher
     * footer and divider only make sense next to the main login/signup form.
     */
    const showPanel = (panel) => {

        allPanels().forEach(p => {
            if (p) p.style.display = (p === panel) ? "block" : "none";
        });

        const isMainForm = panel === elements.form;

        if (elements.divider) elements.divider.style.display = isMainForm ? "block" : "none";
        if (elements.modeFooter) elements.modeFooter.style.display = isMainForm ? "block" : "none";

    };

    /**
     * Open Modal
     */
    const open = () => {

        elements.modal.classList.add("active");
        elements.modal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";

    };

    /**
     * Clears all form inputs and validation error state across every panel
     */
    const resetFormState = () => {

        allPanels().forEach(panel => {
            if (panel) panel.reset();
        });

        document.querySelectorAll("#auth-section .error-msg").forEach(el => {
            el.textContent = "";
        });

        document.querySelectorAll("#auth-section .has-error").forEach(el => {
            el.classList.remove("has-error");
        });

        if (elements.authPassword) elements.authPassword.type = "password";
        if (elements.authConfirmPassword) elements.authConfirmPassword.type = "password";
        if (elements.eyeIcon) elements.eyeIcon.innerHTML = EYE_OPEN_SVG;

    };

    /**
     * Close Modal
     */
    const close = () => {

        elements.modal.classList.remove("active");
        elements.modal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";

        resetFormState();

        // Always return to the main login/signup form for the next time
        // the modal is opened, and reset the mode back to login.
        showPanel(elements.form);
        if (isSignupMode) showAuthForm("login");

    };

    /**
     * Toast (uses the CSS-driven #authToast.show / .error transition)
     */
    const toast = (message, type = "success") => {

        if (!elements.toast) return;

        if (toastTimer) clearTimeout(toastTimer);

        elements.toast.textContent = message;
        elements.toast.className = `auth-toast show ${type === "error" ? "error" : ""}`.trim();

        toastTimer = setTimeout(() => {
            elements.toast.className = "auth-toast";
        }, 3500);

    };

    /**
     * Loading Button
     */
    const loading = (button, text, state) => {
        AuthHelpers.setButtonLoading(button, text, state);
    };

    /**
     * Switch Mode (Login <-> Signup) on the main auth form
     */
    const updateMode = () => {

        if (elements.container) {
            elements.container.classList.toggle("signup-mode", isSignupMode);
        }

        if (isSignupMode) {

            elements.title.textContent = "Create Account";
            elements.subtitle.textContent = "Create your Paper Bags account";
            elements.submitBtn.textContent = "Create Account";
            elements.toggleText.textContent = "Already have an account?";
            elements.toggleBtn.textContent = "Login";

        } else {

            elements.title.textContent = "Welcome Back";
            elements.subtitle.textContent = "Login to continue";
            elements.submitBtn.textContent = "Login";
            elements.toggleText.textContent = "Don't have an account?";
            elements.toggleBtn.textContent = "Sign Up";

        }

        showPanel(elements.form);

    };

    const switchMode = () => {
        isSignupMode = !isSignupMode;
        updateMode();
    };

    /**
     * Force the main form into a specific mode ('login' | 'signup')
     */
    const showAuthForm = (mode = "login") => {
        isSignupMode = mode === "signup";
        updateMode();
    };

    /**
     * Panel Switchers
     */
    const showSignupOTP = () => showPanel(elements.signupOtpForm);
    const showForgotPasswordForm = () => showPanel(elements.forgotPasswordForm);
    const showResetOtpForm = () => showPanel(elements.resetOtpForm);
    const showResetPasswordPanel = () => showPanel(elements.resetPasswordForm);

    /**
     * ==========================================
     * Render User Avatar
     * ==========================================
     */
    const renderUser = (user) => {

        const loginBtn = document.getElementById("openAuthBtn");

        if (!loginBtn || !user) return;

        const safeName = AuthHelpers.escapeHtml(user.fullName || "");
        const safeEmail = AuthHelpers.escapeHtml(user.email || "");
        const initial = AuthHelpers.escapeHtml(
            user.profileInitial || (user.fullName ? user.fullName.charAt(0).toUpperCase() : "?")
        );

        const wrapper = document.createElement("div");
        wrapper.className = "user-menu";

        wrapper.innerHTML = `
            <button class="user-avatar" id="userAvatar" type="button" aria-label="Account menu">
                ${initial}
            </button>
            <div class="user-dropdown" id="userDropdown">
                <div class="dropdown-header">
                    <div class="dropdown-avatar">
                        ${initial}
                    </div>
                    <div>
                        <strong>${safeName}</strong>
                        <small>${safeEmail}</small>
                    </div>
                </div>
                <hr>
                <button class="dropdown-item" id="profileBtn" type="button">
                    👤 Profile
                </button>
                <button class="dropdown-item" id="settingsBtn" type="button">
                    ⚙ Settings
                </button>
                <button class="dropdown-item logout" id="logoutBtn" type="button">
                    🚪 Logout
                </button>
            </div>
        `;

        loginBtn.parentNode.replaceChild(wrapper, loginBtn);

        setupDropdown();

    };

    /**
     * ==========================================
     * Dropdown
     * ==========================================
     */
    const setupDropdown = () => {

        const avatar = document.getElementById("userAvatar");
        const dropdown = document.getElementById("userDropdown");

        if (!avatar || !dropdown) return;

        avatar.onclick = e => {
            e.stopPropagation();
            dropdown.classList.toggle("show");
        };

        // Bind the outside-click-closes-dropdown listener only once, ever,
        // instead of re-assigning document.onclick on every renderUser() call
        // (which would silently clobber any other global click handler).
        if (!dropdownOutsideClickBound) {
            document.addEventListener("click", () => {
                document.querySelectorAll(".user-dropdown.show")
                    .forEach(el => el.classList.remove("show"));
            });
            dropdownOutsideClickBound = true;
        }

    };

    /**
     * ==========================================
     * Logout
     * ==========================================
     */
    const bindLogout = (callback) => {

        document.addEventListener("click", e => {
            if (e.target.id !== "logoutBtn") return;
            callback();
        });

    };

    /**
     * Real-time field error clearing
     */
    const clearFieldError = (input) => {

        const wrapper = input.closest(".input-wrapper");
        const errorEl = input.closest(".form-group")?.querySelector(".error-msg");

        input.classList.remove("has-error");
        if (wrapper) wrapper.classList.remove("has-error");
        if (errorEl) errorEl.textContent = "";

    };

    const bindLiveErrorClearing = () => {

        document.querySelectorAll("#auth-section .auth-form input").forEach(input => {
            input.addEventListener("input", () => clearFieldError(input));
        });

    };

    /**
     * Password visibility toggle
     */
    const bindPasswordToggle = () => {

        if (!elements.togglePasswordBtn) return;

        elements.togglePasswordBtn.addEventListener("click", () => {

            const isPassword = elements.authPassword.type === "password";
            const nextType = isPassword ? "text" : "password";

            elements.authPassword.type = nextType;
            if (elements.authConfirmPassword) {
                elements.authConfirmPassword.type = nextType;
            }

            elements.eyeIcon.innerHTML = isPassword ? EYE_CLOSED_SVG : EYE_OPEN_SVG;
            elements.togglePasswordBtn.setAttribute(
                "aria-label",
                isPassword ? "Hide password" : "Show password"
            );

        });

    };

    const init = () => {

        if (elements.openBtn) {
            elements.openBtn.onclick = e => {
                e.preventDefault();
                open();
            };
        }

        if (elements.closeBtn) elements.closeBtn.onclick = close;
        if (elements.backdrop) elements.backdrop.onclick = close;
        if (elements.toggleBtn) elements.toggleBtn.onclick = switchMode;

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && elements.modal.classList.contains("active")) {
                close();
            }
        });

        if (elements.forgotPasswordBtn) {
            elements.forgotPasswordBtn.addEventListener("click", (e) => {
                e.preventDefault();
                showForgotPasswordForm();
            });
        }

        if (elements.backToSignupBtn) {
            elements.backToSignupBtn.addEventListener("click", () => showAuthForm("signup"));
        }

        [
            elements.backToLoginFromForgotBtn,
            elements.backToLoginFromResetOtpBtn,
            elements.backToLoginFromResetPasswordBtn
        ].forEach(btn => {
            if (btn) btn.addEventListener("click", () => showAuthForm("login"));
        });

        bindPasswordToggle();
        bindLiveErrorClearing();

        updateMode();

    };

    return {

        init,
        open,
        close,
        toast,
        loading,
        switchMode,
        updateMode,
        showAuthForm,
        showSignupOTP,
        showForgotPasswordForm,
        showResetOtpForm,
        showResetPasswordPanel,
        renderUser,
        bindLogout,

        get isSignupMode() {
            return isSignupMode;
        }

    };

})();
