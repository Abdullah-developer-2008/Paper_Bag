const { body } = require("express-validator");
const Order = require("../models/Order");


const updateOrderStatusValidation = [

    body("orderStatus")
        .trim()
        .notEmpty()
        .withMessage("Order status is required.")
        .isIn(Order.ORDER_STATUSES)
        .withMessage(`Order status must be one of: ${Order.ORDER_STATUSES.join(", ")}.`)

];


const updatePaymentStatusValidation = [

    body("paymentStatus")
        .trim()
        .notEmpty()
        .withMessage("Payment status is required.")
        .isIn(Order.PAYMENT_STATUSES)
        .withMessage(`Payment status must be one of: ${Order.PAYMENT_STATUSES.join(", ")}.`)

];


module.exports = {
    updateOrderStatusValidation,
    updatePaymentStatusValidation
};
