const nodemailer = require("nodemailer");

// Sends real mail through your own Gmail account via SMTP + an App Password
// (not your normal Gmail password - generate one at
// https://myaccount.google.com/apppasswords). Unlike Resend's free sandbox
// domain, this can deliver to any recipient with no domain verification step.
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD
    }
});

module.exports = transporter;
