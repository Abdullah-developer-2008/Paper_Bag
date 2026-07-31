const express = require("express");
const rateLimit = require("express-rate-limit");

const router = express.Router();

const contactController = require("../controllers/contactController");
const { contactValidation } = require("../validators/contactValidator");
const validationMiddleware = require("../middleware/validationMiddleware");


const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many messages sent. Please try again later."
    }
});


/*
|--------------------------------------------------------------------------
| Submit Contact Form
|--------------------------------------------------------------------------
*/

router.post(
    "/",
    contactLimiter,
    contactValidation,
    validationMiddleware,
    contactController.submitContactForm
);


module.exports = router;
