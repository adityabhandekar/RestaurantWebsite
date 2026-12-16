import uploads from './routes/uploads.js';
import {managementPublic,managementAdmin} from './routes/management.js';

import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import {
    publicCategoryRoutes,
    adminCategoryRoutes
} from "./routes/category.js";

import adminAuthRoutes from "./routes/adminAuth.js";

import {
    publicMenuRoutes,
    adminMenuRoutes
} from "./routes/menu.js";




import {checkoutRoutes,adminCheckoutRoutes} from "./routes/checkout.js";
import {webhook} from "./services/razorpay.js";
import notificationRoutes from "./routes/notifications.js";
const app = express();

// Security middleware
app.use(helmet());

app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.post("/api/v1/payments/razorpay/webhook",express.raw({type:"application/json",limit:"256kb"}),webhook);
// Body parsers
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Root route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Restaurant API is running"
    });
});

// Health check
app.get("/api/v1/health", (req, res) => {
    const connected =
        mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        success: connected,
        server: "Running",
        database: connected
            ? "Connected"
            : "Disconnected",
        timestamp: new Date().toISOString()
    });
});

// ============================
// API Routes
// ============================
// Public APIs
app.use("/api/v1/categories", publicCategoryRoutes);
app.use("/api/v1/menu", publicMenuRoutes);


// Admin APIs
app.use("/api/v1/admin/categories", adminCategoryRoutes);
app.use("/api/v1/admin/menu", adminMenuRoutes);


app.use("/api/v1", checkoutRoutes);
app.use("/api/v1/admin", adminCheckoutRoutes);
// Admin Authentication
app.use("/api/v1/admin/notifications", notificationRoutes);
app.use("/api/v1/admin/uploads", uploads);
app.use("/api/v1", managementPublic);
app.use("/api/v1/admin", managementAdmin);
app.use("/api/v1/admin", adminAuthRoutes);



// Future API modules will be registered here.

// Route not found
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.name);

    const status = err.status || 500;

    res.status(status).json({
        success: false,
        message: status === 500
            ? "Internal server error"
            : err.message
    });
});

export default app;