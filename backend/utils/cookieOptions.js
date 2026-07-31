const REMEMBER_ME_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 Days
const DEFAULT_MAX_AGE = 1 * 24 * 60 * 60 * 1000; // 1 Day

const getCookieOptions = (rememberMe = true) => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: rememberMe ? REMEMBER_ME_MAX_AGE : DEFAULT_MAX_AGE
});

module.exports = getCookieOptions;
