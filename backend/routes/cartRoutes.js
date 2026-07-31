const express = require("express");
const router = express.Router();

const cartController = require("../controllers/cartController");
const authMiddleware = require("../middleware/authMiddleware");
const validationMiddleware = require("../middleware/validationMiddleware");
const {
    addToCartValidation,
    updateQuantityValidation,
    productIdParamValidation
} = require("../validators/cartValidator");


// Every cart route requires a logged-in user.
router.use(authMiddleware);


router.get("/", cartController.getCart);

router.post(
    "/items",
    addToCartValidation,
    validationMiddleware,
    cartController.addItem
);

router.patch(
    "/items/:productId",
    updateQuantityValidation,
    validationMiddleware,
    cartController.updateItemQuantity
);

router.delete(
    "/items/:productId",
    productIdParamValidation,
    validationMiddleware,
    cartController.removeItem
);

router.delete("/", cartController.clearCart);


module.exports = router;
