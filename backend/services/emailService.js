const transporter = require("../config/mailer");
const escapeHtml = require("../utils/escapeHtml");

const senderAddress = () =>
    `"${process.env.EMAIL_FROM_NAME || "Paper Bags"}" <${process.env.GMAIL_USER}>`;



const sendOTPEmail = async (
    email,
    name,
    otp
) => {

    try {

        await transporter.sendMail({

            from: senderAddress(),

            to: email,

            subject: "Your Paper Bags Verification Code",

            // Plain-text alternative: HTML-only mail is one of the more
            // common spam-filter red flags, especially from personal SMTP
            // senders without their own verified domain.
            text: `Welcome ${name},\n\nYour verification code is: ${otp}\n\nThis code expires in 10 minutes.\n\n© 2026 Paper Bags. All rights reserved.`,

            html: `
            <!DOCTYPE html>
            <html>

            <head>
                <style>

                body {
                    font-family: Arial, sans-serif;
                    background: #f4f7f5;
                    padding: 30px;
                }

                .container {
                    max-width: 500px;
                    margin:auto;
                    background:white;
                    padding:30px;
                    border-radius:12px;
                    text-align:center;
                }

                .otp {
                    font-size:32px;
                    font-weight:bold;
                    letter-spacing:8px;
                    color:#1b7f5a;
                    margin:20px 0;
                }

                .footer {
                    margin-top:20px;
                    font-size:13px;
                    color:#777;
                }

                </style>
            </head>


            <body>

            <div class="container">

                <h2>
                    Welcome ${escapeHtml(name)}
                </h2>


                <p>
                    Use this verification code
                    to complete your account setup.
                </p>


                <div class="otp">
                    ${escapeHtml(otp)}
                </div>


                <p>
                    This code expires in 10 minutes.
                </p>


                <div class="footer">
                    © 2026 Paper Bags. All rights reserved.
                </div>


            </div>


            </body>

            </html>
            `
        });

        return true;


    } catch (error) {

        console.error(
            "Email sending failed:",
            error
        );

        throw new Error(
            "Unable to send verification email."
        );

    }

};



/**
 * Send Contact Form Submission
 */
const sendContactEmail = async ({ name, email, subject, message }) => {

    try {

        await transporter.sendMail({

            from: senderAddress(),

            to: process.env.CONTACT_EMAIL_TO || process.env.GMAIL_USER,

            replyTo: email,

            subject: `New Contact Inquiry: ${escapeHtml(subject)}`,

            text: `New website contact inquiry\n\nFrom: ${name} <${email}>\nSubject: ${subject}\n\n${message}`,

            html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                body { font-family: Arial, sans-serif; background: #f4f7f5; padding: 30px; }
                .container { max-width: 560px; margin:auto; background:white; padding:30px; border-radius:12px; }
                .row { margin-bottom: 14px; }
                .label { font-size:12px; text-transform:uppercase; letter-spacing:.05em; color:#64748b; font-weight:700; }
                .value { font-size:15px; color:#0f172a; }
                .message-box { background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:16px; white-space:pre-wrap; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h2>New Website Contact Inquiry</h2>
                    <div class="row">
                        <div class="label">From</div>
                        <div class="value">${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</div>
                    </div>
                    <div class="row">
                        <div class="label">Subject</div>
                        <div class="value">${escapeHtml(subject)}</div>
                    </div>
                    <div class="row">
                        <div class="label">Message</div>
                        <div class="message-box">${escapeHtml(message)}</div>
                    </div>
                </div>
            </body>
            </html>
            `
        });

        return true;

    } catch (error) {

        console.error("Contact email sending failed:", error);

        throw new Error("Unable to send your message right now. Please try again shortly.");

    }

};



module.exports = {
    sendOTPEmail,
    sendContactEmail
};
