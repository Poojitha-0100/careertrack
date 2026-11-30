
const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const workspaceMiddleware = require("./middleware/workspace");
const applicationRoutes = require("./routes/applications");

// Load environment variables
dotenv.config();

// Initialize Express application
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Health check API endpoint
app.get("/api/health", (req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;

    res.status(databaseConnected ? 200 : 503).json({
        message: "CareerTrack server is running!",
        status: databaseConnected ? "success" : "degraded",
        database: databaseConnected ? "connected" : "disconnected"
    });
});

// Application API routes
app.use(
    "/api/applications",
    workspaceMiddleware,
    applicationRoutes
);

// Handle unknown API endpoints
app.use("/api", (req, res) => {
    res.status(404).json({
        message: "API endpoint not found."
    });
});

// Centralized error handling
app.use((error, req, res, next) => {
    if (error.name === "ValidationError") {
        return res.status(400).json({
            message: error.message
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            message: "Invalid data provided."
        });
    }

    if (error.status === 400) {
        return res.status(400).json({
            message: "Invalid request."
        });
    }

    console.error("Server error:", error.name);

    res.status(500).json({
        message: "An unexpected server error occurred."
    });
});

// Connect to MongoDB and start the server
async function startServer() {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: "careertrack"
        });

        console.log("MongoDB Atlas connected successfully!");

        app.listen(PORT, () => {
            console.log(`CareerTrack server running on port ${PORT}`);
            console.log(`http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error.name);
        process.exit(1);
    }
}

startServer();
