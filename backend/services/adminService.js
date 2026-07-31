const mongoose = require("mongoose");
const Order = require("../models/Order");
const User = require("../models/User");
const { formatOrder } = require("./orderService");


/**
 * Dashboard overview numbers.
 * "Total Revenue" is the sum of orders that have actually been paid
 * (paymentStatus: "paid") rather than every order ever placed, since
 * pending/unpaid orders aren't real revenue yet.
 */
const getDashboardStats = async () => {

    const [
        totalOrders,
        pendingOrders,
        completedOrders,
        cancelledOrders,
        totalCustomers,
        revenueResult
    ] = await Promise.all([
        Order.countDocuments({}),
        Order.countDocuments({ orderStatus: "pending" }),
        Order.countDocuments({ orderStatus: "completed" }),
        Order.countDocuments({ orderStatus: "cancelled" }),
        User.countDocuments({ role: "user" }),
        Order.aggregate([
            { $match: { paymentStatus: "paid" } },
            { $group: { _id: null, total: { $sum: "$total" } } }
        ])
    ]);

    return {
        totalOrders,
        pendingOrders,
        completedOrders,
        cancelledOrders,
        totalCustomers,
        totalRevenue: revenueResult[0]?.total || 0
    };

};


const buildOrderQuery = ({ search, orderStatus, paymentStatus }) => {

    const query = {};

    if (orderStatus) {
        query.orderStatus = orderStatus;
    }

    if (paymentStatus) {
        query.paymentStatus = paymentStatus;
    }

    if (search) {

        const trimmed = search.trim();
        const isValidObjectId = mongoose.Types.ObjectId.isValid(trimmed);

        const orConditions = [
            { "shipping.fullName": { $regex: trimmed, $options: "i" } },
            { "shipping.email": { $regex: trimmed, $options: "i" } },
            { "shipping.phone": { $regex: trimmed, $options: "i" } }
        ];

        if (isValidObjectId) {
            orConditions.push({ _id: trimmed });
        }

        query.$or = orConditions;

    }

    return query;

};


const listOrders = async ({ search, orderStatus, paymentStatus, page = 1, limit = 20 }) => {

    const query = buildOrderQuery({ search, orderStatus, paymentStatus });

    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    const [orders, total] = await Promise.all([
        Order.find(query)
            .sort({ createdAt: -1 })
            .skip((safePage - 1) * safeLimit)
            .limit(safeLimit),
        Order.countDocuments(query)
    ]);

    return {
        orders: orders.map(formatOrder),
        pagination: {
            page: safePage,
            limit: safeLimit,
            total,
            pages: Math.ceil(total / safeLimit) || 1
        }
    };

};


const getOrder = async (orderId) => {

    const order = await Order.findById(orderId);

    if (!order) {
        throw new Error("Order not found.");
    }

    return formatOrder(order);

};


const updateOrderStatus = async (orderId, orderStatus) => {

    if (!Order.ORDER_STATUSES.includes(orderStatus)) {
        throw new Error("Invalid order status.");
    }

    const order = await Order.findByIdAndUpdate(
        orderId,
        { orderStatus },
        { new: true }
    );

    if (!order) {
        throw new Error("Order not found.");
    }

    return formatOrder(order);

};


const updatePaymentStatus = async (orderId, paymentStatus) => {

    if (!Order.PAYMENT_STATUSES.includes(paymentStatus)) {
        throw new Error("Invalid payment status.");
    }

    const order = await Order.findByIdAndUpdate(
        orderId,
        { paymentStatus },
        { new: true }
    );

    if (!order) {
        throw new Error("Order not found.");
    }

    return formatOrder(order);

};


module.exports = {
    getDashboardStats,
    listOrders,
    getOrder,
    updateOrderStatus,
    updatePaymentStatus
};
