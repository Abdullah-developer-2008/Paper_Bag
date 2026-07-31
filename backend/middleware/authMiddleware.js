const jwt = require("jsonwebtoken");


const authMiddleware = (req, res, next) => {

    try {

        // Get token from HTTP-only cookie
        const token = req.cookies.token;


        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. Please login."
            });
        }


        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );


        // Attach user data to request
        req.user = decoded;


        next();


    } catch (error) {

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });

    }

};


module.exports = authMiddleware;