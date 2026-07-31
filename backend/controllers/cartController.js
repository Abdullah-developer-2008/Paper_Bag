const asyncHandler = require("../middleware/asyncHandler");
const cartService = require("../services/cartService");


const getCart = asyncHandler(async (req, res) => {

    const cart = await cartService.getCart(req.user.id);

    res.status(200).json({
        success: true,
        cart
    });

});


const addItem = asyncHandler(async (req, res) => {

    const { productId, quantity } = req.body;

    const cart = await cartService.addItem(req.user.id, productId, quantity);

    res.status(200).json({
        success: true,
        message: "Item added to cart.",
        cart
    });

});


const updateItemQuantity = asyncHandler(async (req, res) => {

    const cart = await cartService.updateItemQuantity(
        req.user.id,
        req.params.productId,
        req.body.quantity
    );

    res.status(200).json({
        success: true,
        message: "Cart updated.",
        cart
    });

});


const removeItem = asyncHandler(async (req, res) => {

    const cart = await cartService.removeItem(req.user.id, req.params.productId);

    res.status(200).json({
        success: true,
        message: "Item removed from cart.",
        cart
    });

});


const clearCart = asyncHandler(async (req, res) => {

    const cart = await cartService.clearCart(req.user.id);

    res.status(200).json({
        success: true,
        message: "Cart cleared.",
        cart
    });

});


module.exports = {
    getCart,
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart
};
