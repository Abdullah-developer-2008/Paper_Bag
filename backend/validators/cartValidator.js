const { body, param } = require("express-validator");


const addToCartValidation = [

    body("productId")
        .trim()
        .notEmpty()
        .withMessage("Product id is required."),

    body("quantity")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Quantity must be a positive number.")

];


const updateQuantityValidation = [

    param("productId")
        .trim()
        .notEmpty()
        .withMessage("Product id is required."),

    body("quantity")
        .isInt({ min: 1 })
        .withMessage("Quantity must be a positive number.")

];


const productIdParamValidation = [

    param("productId")
        .trim()
        .notEmpty()
        .withMessage("Product id is required.")

];


module.exports = {
    addToCartValidation,
    updateQuantityValidation,
    productIdParamValidation
};
