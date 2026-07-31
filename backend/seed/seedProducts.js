// One-off script to populate the Product collection from the 8 products
// already hardcoded in frontend/index.html's catalog page (data-id p1..p8).
// Safe to re-run: upserts by productId, never duplicates.
//
// Usage: node seed/seedProducts.js

require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/Product");

const PRODUCTS = [
    {
        productId: "p1",
        name: "Craft Paper Shopping Bag",
        category: "Bags & Carriers",
        description: "Size: Medium | Ink: Non-Toxic Water-Based",
        price: 0.24,
        image: "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=500&auto=format&fit=crop",
        moq: 500,
        step: 100,
        startQty: 1500,
    },
    {
        productId: "p2",
        name: "Insulated Paper Cup",
        category: "Drinkware",
        description: "Size: Standard | Insulation: Dual-Layer Shell",
        price: 0.12,
        image: "https://images.unsplash.com/photo-1576085898323-2183fa9bc2af?q=80&w=500&auto=format&fit=crop",
        moq: 1000,
        step: 500,
        startQty: 2000,
    },
    {
        productId: "p3",
        name: "Craft Paper Food Box",
        category: "Food Service",
        description: "Size: Medium | Leak-Proof Lining",
        price: 0.35,
        image: "https://images.unsplash.com/photo-1594385208964-217fc24559cb?q=80&w=500&auto=format&fit=crop",
        moq: 400,
        step: 100,
        startQty: 400,
    },
    {
        productId: "p4",
        name: "Natural Wooden Fork",
        category: "Utensils",
        description: "Material: Natural Smooth Birchwood",
        price: 0.08,
        image: "https://images.unsplash.com/photo-1612195583950-b8fd34c87093?q=80&w=500&auto=format&fit=crop",
        moq: 2000,
        step: 500,
        startQty: 2000,
    },
    {
        productId: "p5",
        name: "Natural Wooden Spoon",
        category: "Utensils",
        description: "Material: Natural Smooth Birchwood",
        price: 0.08,
        image: "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?q=80&w=500&auto=format&fit=crop",
        moq: 2000,
        step: 500,
        startQty: 2000,
    },
    {
        productId: "p6",
        name: "Ergonomic Wood Knife",
        category: "Utensils",
        description: "Material: Strong Natural Birchwood",
        price: 0.09,
        image: "https://images.unsplash.com/photo-1531234799389-d879353b91d2?q=80&w=500&auto=format&fit=crop",
        moq: 2000,
        step: 500,
        startQty: 2000,
    },
    {
        productId: "p7",
        name: "PLA Clear Container",
        category: "Food Service",
        description: "Material: Plant-Based Clear PLA Plastic",
        price: 0.42,
        image: "https://images.unsplash.com/photo-1606787366850-de6330128bfc?q=80&w=500&auto=format&fit=crop",
        moq: 600,
        step: 100,
        startQty: 600,
    },
    {
        productId: "p8",
        name: "Round Wooden Stand",
        category: "Display & Merchandising",
        description: "Material: Premium Round Counter Display",
        price: 4.5,
        image: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?q=80&w=500&auto=format&fit=crop",
        moq: 100,
        step: 10,
        startQty: 100,
    },
];

(async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000,
        });

        for (const product of PRODUCTS) {
            await Product.findOneAndUpdate(
                { productId: product.productId },
                product,
                { upsert: true, new: true, setDefaultsOnInsert: true }
            );
        }

        console.log(`Seeded ${PRODUCTS.length} products.`);
    } catch (error) {
        console.error("Seeding failed:", error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
})();
