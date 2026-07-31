require("dotenv").config();

const mongoose = require("mongoose");

console.log("MONGODB_URI is set:", Boolean(process.env.MONGODB_URI));

(async () => {
    try {

        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000
        });

        console.log("Connected!");
        console.log(conn.connection.host);

    } catch (err) {

        console.error("FULL ERROR:");
        console.error(err);

    } finally {

        process.exit();

    }
})();