const express = require("express");
const mongoose = require("mongoose");
const Application = require("../models/Application");
const { calculateAnalytics } = require("../utils/analytics");
const { calculateDeadlines } = require("../utils/deadlines");

const router = express.Router();

// Fields that users are allowed to modify
const allowedFields = [
    "company",
    "jobTitle",
    "location",
    "employmentType",
    "status",
    "appliedDate",
    "deadline",
    "interviewDate",
    "followUpDate",
    "jobUrl",
    "notes"
];

// Extract permitted fields from the request
function getApplicationData(body) {
    const data = {};

    for (const field of allowedFields) {
        if (Object.hasOwn(body, field)) {
            data[field] = body[field];
        }
    }

    return data;
}

// Maintain application history for analytics
function updateHistory(application) {
    if (["Interviewing", "Offer", "Accepted"]
        .includes(application.status)) {
        application.hasInterviewed = true;
    }

    if (["Offer", "Accepted"]
        .includes(application.status)) {
        application.hasReceivedOffer = true;
    }
}

// Validate application ID
router.param("id", (req, res, next, id) => {
    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({
            message: "Invalid application ID."
        });
    }

    next();
});

// GET: Retrieve all applications
router.get("/", async (req, res, next) => {
    try {
        const applications = await Application.find({
            workspaceId: req.workspaceId
        }).sort({ createdAt: -1 });

        res.json(applications);
    } catch (error) {
        next(error);
    }
});

// GET: Retrieve application analytics
router.get("/analytics", async (req, res, next) => {
    try {
        const applications = await Application.find({
            workspaceId: req.workspaceId
        });

        const analytics = calculateAnalytics(applications);

        res.json(analytics);
    } catch (error) {
        next(error);
    }
});

// GET: Retrieve deadlines and reminders
router.get("/deadlines", async (req, res, next) => {
    try {
        const applications = await Application.find({
            workspaceId: req.workspaceId
        });

        const reminders = calculateDeadlines(applications);

        res.json(reminders);
    } catch (error) {
        next(error);
    }
});

// GET: Retrieve a specific application
router.get("/:id", async (req, res, next) => {
    try {
        const application = await Application.findOne({
            _id: req.params.id,
            workspaceId: req.workspaceId
        });

        if (!application) {
            return res.status(404).json({
                message: "Application not found."
            });
        }

        res.json(application);
    } catch (error) {
        next(error);
    }
});

// POST: Create a new application
router.post("/", async (req, res, next) => {
    try {
        const data = getApplicationData(req.body);

        const application = new Application({
            ...data,
            workspaceId: req.workspaceId
        });

        updateHistory(application);

        await application.save();

        res.status(201).json(application);
    } catch (error) {
        next(error);
    }
});

// PUT: Update an existing application
router.put("/:id", async (req, res, next) => {
    try {
        const application = await Application.findOne({
            _id: req.params.id,
            workspaceId: req.workspaceId
        });

        if (!application) {
            return res.status(404).json({
                message: "Application not found."
            });
        }

        const data = getApplicationData(req.body);

        application.set(data);

        updateHistory(application);

        await application.save();

        res.json(application);
    } catch (error) {
        next(error);
    }
});

// DELETE: Remove an application
router.delete("/:id", async (req, res, next) => {
    try {
        const application = await Application.findOneAndDelete({
            _id: req.params.id,
            workspaceId: req.workspaceId
        });

        if (!application) {
            return res.status(404).json({
                message: "Application not found."
            });
        }

        res.json({
            message: "Application deleted successfully."
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
