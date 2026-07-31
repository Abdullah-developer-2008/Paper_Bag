const asyncHandler = require("../middleware/asyncHandler");
const orderService = require("../services/orderService");


const placeOrder = asyncHandler(async (req, res) => {

    const { shipping, notes } = req.body;

    const order = await orderService.placeOrder(req.user.id, { shipping, notes });

    res.status(201).json({
        success: true,
        message: "Order placed successfully.",
        order
    });

});


const listOwnOrders = asyncHandler(async (req, res) => {

    const orders = await orderService.listOwnOrders(req.user.id);

    res.status(200).json({
        success: true,
        orders
    });

});


const getOwnOrder = asyncHandler(async (req, res) => {

    const order = await orderService.getOwnOrder(req.user.id, req.params.orderId);

    res.status(200).json({
        success: true,
        order
    });

});


module.exports = {
    placeOrder,
    listOwnOrders,
    getOwnOrder
};
