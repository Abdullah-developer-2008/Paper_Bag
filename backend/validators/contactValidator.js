const { body } = require("express-validator");


// Contact Form Validation
const contactValidation = [

    body("name")
        .trim()
        .notEmpty()
        .withMessage("Full name is required.")
        .isLength({ min: 2, max: 100 })
        .withMessage("Full name must be between 2 and 100 characters."),


    body("email")
        .trim()
        .normalizeEmail()
        .isEmail()
        .withMessage("Please enter a valid email address."),


    body("subject")
        .trim()
        .notEmpty()
        .withMessage("Subject is required.")
        .isLength({ min: 3, max: 150 })
        .withMessage("Subject must be between 3 and 150 characters."),


    body("message")
        .trim()
        .notEmpty()
        .withMessage("Message is required.")
        .isLength({ min: 10, max: 3000 })
        .withMessage("Message must be between 10 and 3000 characters.")

];


module.exports = {
    contactValidation
};
