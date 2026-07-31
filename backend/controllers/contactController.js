const asyncHandler = require("../middleware/asyncHandler");
const { sendContactEmail } = require("../services/emailService");


/*
|--------------------------------------------------------------------------
| Submit Contact Form
|--------------------------------------------------------------------------
*/

const submitContactForm = asyncHandler(async (req, res) => {

    const { name, email, subject, message } = req.body;

    await sendContactEmail({ name, email, subject, message });

    res.status(200).json({
        success: true,
        message: "Your message has been sent. Our team will follow up within 12 hours."
    });

});


module.exports = {
    submitContactForm
};
