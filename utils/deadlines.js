const DAY_IN_MS = 24 * 60 * 60 * 1000;

const CLOSED_STATUSES = [
    "Accepted",
    "Rejected",
    "Withdrawn"
];

// Convert a date into a UTC calendar day
function normalizeDate(value) {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return new Date(Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate()
    ));
}

// Calculate the number of days between two dates
function daysUntil(date, today = new Date()) {
    const target = normalizeDate(date);
    const current = normalizeDate(today);

    if (!target || !current) {
        return null;
    }

    return Math.round(
        (target.getTime() - current.getTime()) / DAY_IN_MS
    );
}

// Determine reminder priority
function getPriority(days) {
    if (days <= 3) {
        return "High";
    }

    if (days <= 7) {
        return "Medium";
    }

    return "Low";
}

// Generate deadline and reminder information
function calculateDeadlines(applications, today = new Date()) {
    const reminders = [];

    function addReminder(application, type, date, message) {
        const days = daysUntil(date, today);

        if (days === null || days > 14) {
            return;
        }

        reminders.push({
            applicationId: String(application._id),
            company: application.company,
            jobTitle: application.jobTitle,
            type: type,
            date: normalizeDate(date).toISOString(),
            daysRemaining: days,
            priority: getPriority(days),
            overdue: days < 0,
            message: message
        });
    }

    for (const application of applications) {
        if (CLOSED_STATUSES.includes(application.status)) {
            continue;
        }

        // Application submission deadlines
        if (application.status === "Saved" &&
            application.deadline) {
            addReminder(
                application,
                "Deadline",
                application.deadline,
                "Application submission deadline"
            );
        }

        // Upcoming interviews
        if (application.status === "Interviewing" &&
            application.interviewDate) {

            const days = daysUntil(
                application.interviewDate,
                today
            );

            if (days !== null && days >= 0) {
                addReminder(
                    application,
                    "Interview",
                    application.interviewDate,
                    "Scheduled interview"
                );
            }
        }

        // Scheduled follow-ups
        if (application.followUpDate) {
            addReminder(
                application,
                "Follow-up",
                application.followUpDate,
                "Scheduled follow-up"
            );
        }

        // Applications awaiting a response
        if (application.status === "Applied" &&
            application.appliedDate &&
            !application.followUpDate) {

            const days = daysUntil(
                application.appliedDate,
                today
            );

            if (days !== null && days <= -14) {
                reminders.push({
                    applicationId: String(application._id),
                    company: application.company,
                    jobTitle: application.jobTitle,
                    type: "Suggested Follow-up",
                    date: normalizeDate(today).toISOString(),
                    daysRemaining: 0,
                    priority: "Medium",
                    overdue: false,
                    message: `No recorded response for ${Math.abs(days)} days`
                });
            }
        }
    }

    // Sort reminders by priority and urgency
    const priorityOrder = {
        High: 0,
        Medium: 1,
        Low: 2
    };

    reminders.sort((a, b) => {
        return (
            priorityOrder[a.priority] -
            priorityOrder[b.priority]
        ) || (
            a.daysRemaining - b.daysRemaining
        );
    });

    return reminders;
}

module.exports = {
    normalizeDate,
    daysUntil,
    getPriority,
    calculateDeadlines
};