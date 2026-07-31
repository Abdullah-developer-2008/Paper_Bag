const { body } = require("express-validator");


const placeOrderValidation = [

    body("shipping.fullName")
        .trim()
        .notEmpty()
        .withMessage("Full name is required.")
        .isLength({ min: 3, max: 100 })
        .withMessage("Full name must be between 3 and 100 characters."),

    body("shipping.email")
        .trim()
        .normalizeEmail()
        .isEmail()
        .withMessage("Please enter a valid email address."),

    body("shipping.phone")
        .trim()
        .notEmpty()
        .withMessage("Phone number is required.")
        .isLength({ min: 6, max: 20 })
        .withMessage("Please enter a valid phone number."),

    body("shipping.address")
        .trim()
        .notEmpty()
        .withMessage("Shipping address is required."),

    body("shipping.city")
        .trim()
        .notEmpty()
        .withMessage("City is required."),

    body("shipping.country")
        .trim()
        .notEmpty()
        .withMessage("Country is required."),

    body("shipping.postalCode")
        .trim()
        .notEmpty()
        .withMessage("Postal code is required."),

    body("notes")
        .optional({ checkFalsy: true })
        .trim()
        .isLength({ max: 1000 })
        .withMessage("Order notes must be under 1000 characters.")

];


module.exports = {
    placeOrderValidation
};
