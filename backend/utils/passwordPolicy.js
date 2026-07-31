// Shared password policy used by validators/authValidator.js (signup/reset
// field-level rules) and services/authService.js (resetPassword re-check)
// so the rules never drift apart from each other. This character class also
// matches frontend/js/authValidation.js so client-side validation reliably
// predicts what the server will accept.

const SPECIAL_CHAR_REGEX = /[@$!%*?&#^()_+\-=[\]{};':"\\|,.<>/?]/;

const STRONG_PASSWORD_REGEX =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

const STRONG_PASSWORD_MESSAGE =
    "Password must contain minimum 8 characters, uppercase, lowercase, number and special character.";

module.exports = {
    SPECIAL_CHAR_REGEX,
    STRONG_PASSWORD_REGEX,
    STRONG_PASSWORD_MESSAGE
};
