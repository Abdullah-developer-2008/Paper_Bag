const asyncHandler = require("../middleware/asyncHandler");
const productService = require("../services/productService");


const listProducts = asyncHandler(async (req, res) => {

    const products = await productService.listProducts();

    res.status(200).json({
        success: true,
        products
    });

});


const getProduct = asyncHandler(async (req, res) => {

    const product = await productService.getProductByProductId(req.params.productId);

    res.status(200).json({
        success: true,
        product
    });

});


module.exports = {
    listProducts,
    getProduct
};
