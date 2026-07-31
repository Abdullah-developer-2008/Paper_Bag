const asyncHandler = require("../middleware/asyncHandler");
const adminService = require("../services/adminService");


const getDashboardStats = asyncHandler(async (req, res) => {

    const stats = await adminService.getDashboardStats();

    res.status(200).json({
        success: true,
        stats
    });

});


const listOrders = asyncHandler(async (req, res) => {

    const { search, orderStatus, paymentStatus, page, limit } = req.query;

    const result = await adminService.listOrders({
        search,
        orderStatus,
        paymentStatus,
        page,
        limit
    });

    res.status(200).json({
        success: true,
        orders: result.orders,
        pagination: result.pagination
    });

});


const getOrder = asyncHandler(async (req, res) => {

    const order = await adminService.getOrder(req.params.orderId);

    res.status(200).json({
        success: true,
        order
    });

});


const updateOrderStatus = asyncHandler(async (req, res) => {

    const order = await adminService.updateOrderStatus(
        req.params.orderId,
        req.body.orderStatus
    );

    res.status(200).json({
        success: true,
        message: "Order status updated.",
        order
    });

});


const updatePaymentStatus = asyncHandler(async (req, res) => {

    const order = await adminService.updatePaymentStatus(
        req.params.orderId,
        req.body.paymentStatus
    );

    res.status(200).json({
        success: true,
        message: "Payment status updated.",
        order
    });

});


module.exports = {
    getDashboardStats,
    listOrders,
    getOrder,
    updateOrderStatus,
    updatePaymentStatus
};
