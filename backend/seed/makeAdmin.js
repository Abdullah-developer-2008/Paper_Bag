// Promotes an existing, already-signed-up user to the "admin" role.
// The account must already exist (sign up normally through the site first).
//
// Usage: node seed/makeAdmin.js someone@example.com

require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

const email = process.argv[2];

if (!email) {
    console.error("Usage: node seed/makeAdmin.js <email>");
    process.exit(1);
}

(async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000,
        });

        const user = await User.findOneAndUpdate(
            { email: email.toLowerCase().trim() },
            { role: "admin" },
            { new: true }
        );

        if (!user) {
            console.error(`No account found for "${email}". Sign up normally first, then run this again.`);
            process.exitCode = 1;
            return;
        }

        console.log(`"${user.email}" is now an admin.`);
    } catch (error) {
        console.error("Failed to promote user:", error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
})();
