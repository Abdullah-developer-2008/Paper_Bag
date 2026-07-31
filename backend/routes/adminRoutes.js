const express = require("express");
const router = express.Router();

const adminController = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const validationMiddleware = require("../middleware/validationMiddleware");
const {
    updateOrderStatusValidation,
    updatePaymentStatusValidation
} = require("../validators/adminValidator");


// Every admin route requires a logged-in user AND the "admin" role.
// Normal, authenticated users get a 403 here, not a redirect to login -
// they ARE logged in, they're just not allowed on this surface.
router.use(authMiddleware, adminMiddleware);


router.get("/stats", adminController.getDashboardStats);

router.get("/orders", adminController.listOrders);

router.get("/orders/:orderId", adminController.getOrder);

router.patch(
    "/orders/:orderId/status",
    updateOrderStatusValidation,
    validationMiddleware,
    adminController.updateOrderStatus
);

router.patch(
    "/orders/:orderId/payment-status",
    updatePaymentStatusValidation,
    validationMiddleware,
    adminController.updatePaymentStatus
);


module.exports = router;
