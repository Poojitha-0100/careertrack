const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");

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

// Test API endpoint
app.get("/api/health", (req, res) => {
    res.json({
        message: "CareerTrack server is running!",
        status: "success"
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`CareerTrack server running on port ${PORT}`);
    console.log(`http://localhost:${PORT}`);
});