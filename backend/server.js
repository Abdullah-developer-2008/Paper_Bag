const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const path = require("path");

const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const hpp = require("hpp");
const mongoSanitize = require("express-mongo-sanitize");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const contactRoutes = require("./routes/contactRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const errorMiddleware = require("./middleware/errorMiddleware");





// Database Connection
connectDB();


const app = express();


// Security Middleware
app.use(
    helmet({
        contentSecurityPolicy: false,
    })
);


// Request logging (dev only)
if (process.env.NODE_ENV !== "production") {
    app.use(morgan("dev"));
}


// Default origins cover the common local dev setups (backend-served frontend
// on :5000, and a standalone live-server/frontend dev server on :5500/:3000).
// Override via ALLOWED_ORIGINS in .env for staging/production domains.
const allowedOrigins = (
    process.env.ALLOWED_ORIGINS
        ? process.env.ALLOWED_ORIGINS.split(",").map(origin => origin.trim())
        : [
            "http://127.0.0.1:5500",
            "http://localhost:5500",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://localhost:5000",
            "http://127.0.0.1:5000",
            "https://paperbag-mu.vercel.app"
        ]
);

app.use(cors({
    origin: function (origin, callback) {

        if (!origin) return callback(null, true);

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        callback(new Error("Not allowed by CORS"));
    },
    credentials: true
}));
// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Cookies
app.use(cookieParser(process.env.COOKIE_SECRET));


// Sanitize req.body/req.query/req.params against NoSQL operator injection
app.use(mongoSanitize());

// Protect against HTTP Parameter Pollution
app.use(hpp());


// Rate limit auth endpoints (brute force / OTP guessing protection)
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});


// Static Files (serves the sibling frontend/ folder)
const frontendDir = path.join(__dirname, "..", "frontend");
app.use(express.static(frontendDir));


// Routes
app.use(
    "/api/auth",
    authLimiter,
    authRoutes
);

app.use(
    "/api/contact",
    contactRoutes
);

app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);


// Frontend fallback (SPA entry point)
app.get("*", (req, res, next) => {

    res.sendFile(
        path.join(frontendDir, "index.html"),
        (err) => {
            if (err) next(err);
        }
    );

});


// Error Handler (must be last)
app.use(errorMiddleware);



const PORT = process.env.PORT || 5000;

// Only bind a port for local/traditional hosting; serverless platforms
// (e.g. Vercel) import `app` directly and manage the request lifecycle.
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(
            `[Server] Running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`
        );
    });
}

module.exports = app;