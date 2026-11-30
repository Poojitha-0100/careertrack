const test = require("node:test");
const assert = require("node:assert/strict");

const {
    normalizeDate,
    daysUntil,
    getPriority,
    calculateDeadlines
} = require("../utils/deadlines");

const today = new Date("2026-12-01T00:00:00.000Z");

// Create a sample application for testing
function createApplication(overrides = {}) {
    return {
        _id: "test-application-1",
        company: "Microsoft",
        jobTitle: "Data Science Intern",
        status: "Saved",
        appliedDate: null,
        deadline: null,
        interviewDate: null,
        followUpDate: null,
        ...overrides
    };
}

// Test date normalization
test("Normalizes dates correctly", () => {
    const result = normalizeDate("2026-12-05T15:30:00Z");

    assert.equal(
        result.toISOString(),
        "2026-12-05T00:00:00.000Z"
    );

    assert.equal(normalizeDate(null), null);
    assert.equal(normalizeDate("invalid-date"), null);
});

// Test remaining days
test("Calculates days remaining correctly", () => {
    assert.equal(daysUntil("2026-12-05", today), 4);
    assert.equal(daysUntil("2026-12-01", today), 0);
    assert.equal(daysUntil("2026-11-29", today), -2);
    assert.equal(daysUntil(null, today), null);
});

// Test priority levels
test("Assigns reminder priorities correctly", () => {
    assert.equal(getPriority(-2), "High");
    assert.equal(getPriority(0), "High");
    assert.equal(getPriority(3), "High");
    assert.equal(getPriority(4), "Medium");
    assert.equal(getPriority(7), "Medium");
    assert.equal(getPriority(8), "Low");
    assert.equal(getPriority(14), "Low");
});

// Test empty dataset
test("Handles an empty application dataset", () => {
    assert.deepEqual(calculateDeadlines([], today), []);
});

// Test upcoming deadline
test("Identifies upcoming application deadlines", () => {
    const applications = [
        createApplication({
            deadline: "2026-12-03"
        })
    ];

    const reminders = calculateDeadlines(applications, today);

    assert.equal(reminders.length, 1);
    assert.equal(reminders[0].type, "Deadline");
    assert.equal(reminders[0].daysRemaining, 2);
    assert.equal(reminders[0].priority, "High");
    assert.equal(reminders[0].overdue, false);
});

// Test overdue deadline
test("Identifies overdue application deadlines", () => {
    const applications = [
        createApplication({
            deadline: "2026-11-29"
        })
    ];

    const reminders = calculateDeadlines(applications, today);

    assert.equal(reminders.length, 1);
    assert.equal(reminders[0].daysRemaining, -2);
    assert.equal(reminders[0].overdue, true);
    assert.equal(reminders[0].priority, "High");
});

// Test reminder window
test("Excludes deadlines more than 14 days away", () => {
    const applications = [
        createApplication({
            deadline: "2026-12-16"
        })
    ];

    assert.deepEqual(
        calculateDeadlines(applications, today),
        []
    );
});

// Test submitted applications
test("Excludes submission deadlines for applied jobs", () => {
    const applications = [
        createApplication({
            status: "Applied",
            appliedDate: "2026-11-28",
            deadline: "2026-12-03"
        })
    ];

    assert.deepEqual(
        calculateDeadlines(applications, today),
        []
    );
});

// Test upcoming interviews
test("Identifies upcoming interviews", () => {
    const applications = [
        createApplication({
            status: "Interviewing",
            interviewDate: "2026-12-05"
        })
    ];

    const reminders = calculateDeadlines(applications, today);

    assert.equal(reminders.length, 1);
    assert.equal(reminders[0].type, "Interview");
    assert.equal(reminders[0].daysRemaining, 4);
    assert.equal(reminders[0].priority, "Medium");
});

// Test scheduled follow-ups
test("Identifies overdue scheduled follow-ups", () => {
    const applications = [
        createApplication({
            status: "Applied",
            followUpDate: "2026-11-30"
        })
    ];

    const reminders = calculateDeadlines(applications, today);

    assert.equal(reminders.length, 1);
    assert.equal(reminders[0].type, "Follow-up");
    assert.equal(reminders[0].overdue, true);
    assert.equal(reminders[0].priority, "High");
});

// Test suggested follow-ups
test("Suggests follow-ups after 14 days without response", () => {
    const applications = [
        createApplication({
            status: "Applied",
            appliedDate: "2026-11-17"
        })
    ];

    const reminders = calculateDeadlines(applications, today);

    assert.equal(reminders.length, 1);
    assert.equal(reminders[0].type, "Suggested Follow-up");
    assert.equal(reminders[0].priority, "Medium");
});

// Test duplicate follow-up prevention
test("Does not suggest follow-up when one is scheduled", () => {
    const applications = [
        createApplication({
            status: "Applied",
            appliedDate: "2026-11-10",
            followUpDate: "2026-12-05"
        })
    ];

    const reminders = calculateDeadlines(applications, today);

    assert.equal(reminders.length, 1);
    assert.equal(reminders[0].type, "Follow-up");
});

// Test closed applications
test("Excludes closed applications from reminders", () => {
    const applications = [
        "Accepted",
        "Rejected",
        "Withdrawn"
    ].map(status => createApplication({
        status,
        deadline: "2026-12-02",
        followUpDate: "2026-12-03"
    }));

    assert.deepEqual(
        calculateDeadlines(applications, today),
        []
    );
});

// Test reminder sorting
test("Sorts reminders by priority and urgency", () => {
    const applications = [
        createApplication({
            _id: "1",
            deadline: "2026-12-11"
        }),
        createApplication({
            _id: "2",
            deadline: "2026-12-05"
        }),
        createApplication({
            _id: "3",
            deadline: "2026-12-02"
        }),
        createApplication({
            _id: "4",
            deadline: "2026-11-29"
        })
    ];

    const reminders = calculateDeadlines(applications, today);

    assert.deepEqual(
        reminders.map(reminder => reminder.applicationId),
        ["4", "3", "2", "1"]
    );
});