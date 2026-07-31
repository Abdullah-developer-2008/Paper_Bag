const errorMiddleware = (err, req, res, next) => {

    console.error(err);


    // Default: unexpected/unhandled error -> generic 500, no internal details leaked
    let statusCode = 500;
    let message = "Internal server error.";


    // Custom errors thrown explicitly by services (e.g. `new Error("Email already exists.")`)
    // and Mongoose schema validation errors are expected, client-facing failures.
    if (err.name === "Error" || err.name === "ValidationError") {
        statusCode = 400;
        message = err.message;
    }


    // Invalid ObjectId / cast failures are also a client input problem
    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid request data.";
    }


    // MongoDB duplicate key error
    if (err.code === 11000) {

        statusCode = 400;

        const field = Object.keys(err.keyPattern || {})[0] || "Field";

        message = `${field} already exists.`;
    }


    // JWT-specific failures
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Invalid or expired token.";
    }


    res.status(statusCode).json({
        success: false,
        message
    });

};


module.exports = errorMiddleware;
