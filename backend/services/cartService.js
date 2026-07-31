const Cart = require("../models/Cart");
const Product = require("../models/Product");


/**
 * Shapes a populated cart document into the response format the frontend
 * renders directly (snapshot price/name come from the live Product so the
 * cart always reflects current pricing - unlike a placed Order, which
 * snapshots price/name permanently at checkout time).
 */
const formatCart = (cart) => {

    const items = cart.items
        .filter(item => item.product) // guards against a since-deleted product
        .map(item => {

            const lineTotal = item.product.price * item.quantity;

            return {
                productId: item.product.productId,
                name: item.product.name,
                category: item.product.category,
                description: item.product.description,
                image: item.product.image,
                price: item.product.price,
                step: item.product.step,
                moq: item.product.moq,
                quantity: item.quantity,
                lineTotal
            };

        });

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

    return {
        items,
        subtotal,
        total: subtotal
    };

};


const getOrCreateCart = async (userId) => {

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
        cart = await Cart.create({ user: userId, items: [] });
    }

    return cart;

};


const getCart = async (userId) => {

    const cart = await getOrCreateCart(userId);
    await cart.populate("items.product");

    return formatCart(cart);

};


const addItem = async (userId, productId, quantity) => {

    const product = await Product.findOne({ productId, isActive: true });

    if (!product) {
        throw new Error("Product not found.");
    }

    const cart = await getOrCreateCart(userId);

    const existingItem = cart.items.find(
        item => item.product.toString() === product._id.toString()
    );

    const addQty = quantity || product.startQty || 1;

    if (existingItem) {
        existingItem.quantity += addQty;
    } else {
        cart.items.push({ product: product._id, quantity: addQty });
    }

    await cart.save();
    await cart.populate("items.product");

    return formatCart(cart);

};


const updateItemQuantity = async (userId, productId, quantity) => {

    const product = await Product.findOne({ productId });

    if (!product) {
        throw new Error("Product not found.");
    }

    const cart = await getOrCreateCart(userId);

    const existingItem = cart.items.find(
        item => item.product.toString() === product._id.toString()
    );

    if (!existingItem) {
        throw new Error("Item not found in cart.");
    }

    existingItem.quantity = quantity;

    await cart.save();
    await cart.populate("items.product");

    return formatCart(cart);

};


const removeItem = async (userId, productId) => {

    const product = await Product.findOne({ productId });

    if (!product) {
        throw new Error("Product not found.");
    }

    const cart = await getOrCreateCart(userId);

    cart.items = cart.items.filter(
        item => item.product.toString() !== product._id.toString()
    );

    await cart.save();
    await cart.populate("items.product");

    return formatCart(cart);

};


const clearCart = async (userId) => {

    const cart = await getOrCreateCart(userId);

    cart.items = [];

    await cart.save();

    return formatCart(cart);

};


module.exports = {
    getCart,
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart
};
