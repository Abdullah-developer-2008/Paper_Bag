const Cart = require("../models/Cart");
const Order = require("../models/Order");


const formatOrder = (order) => {

    const plain = order.toObject ? order.toObject() : order;

    return {
        id: plain._id,
        user: plain.user,
        items: plain.items,
        shipping: plain.shipping,
        notes: plain.notes,
        subtotal: plain.subtotal,
        total: plain.total,
        paymentStatus: plain.paymentStatus,
        orderStatus: plain.orderStatus,
        createdAt: plain.createdAt,
        updatedAt: plain.updatedAt
    };

};


/**
 * Places an order from the user's current server-side cart (never from
 * client-submitted item data, so prices/products can't be tampered with),
 * then empties that cart.
 */
const placeOrder = async (userId, { shipping, notes }) => {

    const cart = await Cart.findOne({ user: userId }).populate("items.product");

    if (!cart || cart.items.length === 0) {
        throw new Error("Your cart is empty.");
    }

    const items = cart.items
        .filter(item => item.product)
        .map(item => ({
            product: item.product._id,
            productId: item.product.productId,
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity,
            lineTotal: item.product.price * item.quantity
        }));

    if (items.length === 0) {
        throw new Error("Your cart is empty.");
    }

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

    const order = await Order.create({
        user: userId,
        items,
        shipping,
        notes: notes || "",
        subtotal,
        total: subtotal,
        paymentStatus: "unpaid",
        orderStatus: "pending"
    });

    cart.items = [];
    await cart.save();

    return formatOrder(order);

};


const listOwnOrders = async (userId) => {

    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });

    return orders.map(formatOrder);

};


const getOwnOrder = async (userId, orderId) => {

    const order = await Order.findOne({ _id: orderId, user: userId });

    if (!order) {
        throw new Error("Order not found.");
    }

    return formatOrder(order);

};


module.exports = {
    placeOrder,
    listOwnOrders,
    getOwnOrder,
    formatOrder
};
