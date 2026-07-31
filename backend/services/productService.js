const Product = require("../models/Product");

const listProducts = async () => {
    return Product.find({ isActive: true }).sort({ createdAt: 1 });
};

const getProductByProductId = async (productId) => {
    const product = await Product.findOne({ productId, isActive: true });

    if (!product) {
        throw new Error("Product not found.");
    }

    return product;
};

module.exports = {
    listProducts,
    getProductByProductId,
};
