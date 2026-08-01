const mongoose = require("mongoose");
const dns = require("dns");

// Force Node to prefer IPv4
dns.setDefaultResultOrder("ipv4first");

const connectDB = async () => {
    try {
        const connection = await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000,
        });

        console.log(`[MongoDB] Connected: ${connection.connection.host}`);
    } catch (error) {
        // Don't process.exit() here: on serverless (Vercel) this file runs
        // inside the request handler's process, and exiting kills the whole
        // function instead of letting it return a clean error response.
        console.error("[MongoDB] Connection Failed:");
        console.error(error);
    }
};

module.exports = connectDB;