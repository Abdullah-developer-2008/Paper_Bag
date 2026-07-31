const User = require("../models/User");

// Must run AFTER authMiddleware (needs req.user.id already set from the JWT).
// Looks the role up fresh from the database on every request rather than
// trusting a role claim embedded in the JWT, so a role change (granted or
// revoked) takes effect immediately instead of waiting for the token to expire.
const adminMiddleware = async (req, res, next) => {

    try {

        const user = await User.findById(req.user.id).select("role");

        if (!user || user.role !== "admin") {

            return res.status(403).json({
                success: false,
                message: "Forbidden. Admin access required."
            });

        }

        next();

    } catch (error) {

        return res.status(403).json({
            success: false,
            message: "Forbidden. Admin access required."
        });

    }

};

module.exports = adminMiddleware;
