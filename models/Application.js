const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        workspaceId: {
            type: String,
            required: true,
            index: true
        },

        company: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        jobTitle: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        location: {
            type: String,
            trim: true,
            maxlength: 100,
            default: ""
        },

        employmentType: {
            type: String,
            enum: [
                "Internship",
                "Full-time",
                "Part-time",
                "Co-op",
                "Contract",
                "Other"
            ],
            required: true
        },

        status: {
            type: String,
            enum: [
                "Saved",
                "Applied",
                "Interviewing",
                "Offer",
                "Accepted",
                "Rejected",
                "Withdrawn"
            ],
            default: "Saved",
            required: true
        },

        appliedDate: {
            type: Date,
            default: null
        },

        deadline: {
            type: Date,
            default: null
        },

        interviewDate: {
            type: Date,
            default: null
        },

        followUpDate: {
            type: Date,
            default: null
        },

        jobUrl: {
            type: String,
            trim: true,
            maxlength: 2048,
            default: ""
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: ""
        },

        hasInterviewed: {
            type: Boolean,
            default: false
        },

        hasReceivedOffer: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Application",
    applicationSchema
);
