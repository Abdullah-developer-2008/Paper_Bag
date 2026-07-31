const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        // Stable, human-readable id matching the `data-id` attributes already
        // present in frontend/index.html (p1..p8), so the existing markup
        // never has to change - only what the "Add to Cart" click sends
        // to the backend changes (the id, not a client-trusted price).
        productId: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
        },

        category: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            default: "",
            trim: true,
        },

        price: {
            type: Number,
            required: true,
            min: 0,
        },

        image: {
            type: String,
            default: "",
        },

        // Minimum order quantity, quantity stepper increment, and the
        // quantity a product starts at the first time it's added - mirrors
        // the data-moq / data-step / data-start attributes in the HTML.
        moq: {
            type: Number,
            default: 1,
        },

        step: {
            type: Number,
            default: 1,
        },

        startQty: {
            type: Number,
            default: 1,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

module.exports = mongoose.model("Product", productSchema);
