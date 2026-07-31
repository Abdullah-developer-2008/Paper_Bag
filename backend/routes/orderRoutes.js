const express = require("express");
const router = express.Router();

const orderController = require("../controllers/orderController");
const authMiddleware = require("../middleware/authMiddleware");
const validationMiddleware = require("../middleware/validationMiddleware");
const { placeOrderValidation } = require("../validators/orderValidator");


// Every order route requires a logged-in user.
router.use(authMiddleware);


router.post(
    "/",
    placeOrderValidation,
    validationMiddleware,
    orderController.placeOrder
);

router.get("/", orderController.listOwnOrders);

router.get("/:orderId", orderController.getOwnOrder);


module.exports = router;
