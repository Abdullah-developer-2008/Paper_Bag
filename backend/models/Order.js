const mongoose = require("mongoose");

// Order line items are embedded (not a separate top-level collection) since
// they are always read/written together with their parent order and never
// queried independently - the standard, performant pattern for order
// history. Each line still snapshots product name/price at order time
// (in addition to referencing the live Product) so past orders remain
// accurate even if a product's price changes later.
const orderItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true,
        },

        productId: {
            type: String,
            required: true,
        },

        name: {
            type: String,
            required: true,
        },

        price: {
            type: Number,
            required: true,
            min: 0,
        },

        quantity: {
            type: Number,
            required: true,
            min: 1,
        },

        lineTotal: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { _id: false }
);

const ORDER_STATUSES = [
    "pending",
    "processing",
    "confirmed",
    "shipped",
    "delivered",
    "completed",
    "cancelled",
];

const PAYMENT_STATUSES = ["unpaid", "pending", "paid", "refunded"];

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        items: {
            type: [orderItemSchema],
            required: true,
            validate: {
                validator: (items) => Array.isArray(items) && items.length > 0,
                message: "An order must contain at least one item.",
            },
        },

        shipping: {
            fullName: { type: String, required: true, trim: true },
            email: { type: String, required: true, trim: true, lowercase: true },
            phone: { type: String, required: true, trim: true },
            address: { type: String, required: true, trim: true },
            city: { type: String, required: true, trim: true },
            country: { type: String, required: true, trim: true },
            postalCode: { type: String, required: true, trim: true },
        },

        notes: {
            type: String,
            default: "",
            trim: true,
            maxlength: 1000,
        },

        subtotal: {
            type: Number,
            required: true,
            min: 0,
        },

        total: {
            type: Number,
            required: true,
            min: 0,
        },

        paymentStatus: {
            type: String,
            enum: PAYMENT_STATUSES,
            default: "unpaid",
        },

        orderStatus: {
            type: String,
            enum: ORDER_STATUSES,
            default: "pending",
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

orderSchema.index({ orderStatus: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ createdAt: -1 });

orderSchema.statics.ORDER_STATUSES = ORDER_STATUSES;
orderSchema.statics.PAYMENT_STATUSES = PAYMENT_STATUSES;

module.exports = mongoose.model("Order", orderSchema);
