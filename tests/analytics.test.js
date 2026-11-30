const test = require("node:test");
const assert = require("node:assert/strict");

const {
    calculateAnalytics,
    calculatePercentage
} = require("../utils/analytics");

// Sample application records
const sampleApplications = [
    {
        company: "Microsoft",
        status: "Applied",
        employmentType: "Internship",
        appliedDate: "2026-10-15",
        hasInterviewed: false,
        hasReceivedOffer: false
    },
    {
        company: "Google",
        status: "Interviewing",
        employmentType: "Internship",
        appliedDate: "2026-11-01",
        hasInterviewed: true,
        hasReceivedOffer: false
    },
    {
        company: "Amazon",
        status: "Offer",
        employmentType: "Full-time",
        appliedDate: "2026-11-05",
        hasInterviewed: true,
        hasReceivedOffer: true
    },
    {
        company: "Apple",
        status: "Rejected",
        employmentType: "Internship",
        appliedDate: "2026-11-10",
        hasInterviewed: true,
        hasReceivedOffer: false
    },
    {
        company: "Meta",
        status: "Saved",
        employmentType: "Internship",
        appliedDate: null,
        hasInterviewed: false,
        hasReceivedOffer: false
    }
];

// Test 1: Percentage calculations
test("Calculates percentages correctly", () => {
    assert.equal(calculatePercentage(1, 4), 25);
    assert.equal(calculatePercentage(1, 3), 33.3);
    assert.equal(calculatePercentage(0, 0), 0);
});

// Test 2: Empty application dataset
test("Handles an empty application dataset", () => {
    const result = calculateAnalytics([]);

    assert.equal(result.totalApplications, 0);
    assert.equal(result.submittedApplications, 0);
    assert.equal(result.totalInterviews, 0);
    assert.equal(result.totalOffers, 0);
    assert.equal(result.interviewRate, 0);
    assert.equal(result.offerRate, 0);
    assert.deepEqual(result.statusBreakdown, {});
    assert.deepEqual(result.employmentTypeBreakdown, {});
    assert.deepEqual(result.applicationActivity, []);
});

// Test 3: Application counts
test("Calculates application counts correctly", () => {
    const result = calculateAnalytics(sampleApplications);

    assert.equal(result.totalApplications, 5);
    assert.equal(result.submittedApplications, 4);
    assert.equal(result.totalInterviews, 3);
    assert.equal(result.totalOffers, 1);
});

// Test 4: Interview and offer rates
test("Calculates interview and offer rates correctly", () => {
    const result = calculateAnalytics(sampleApplications);

    assert.equal(result.interviewRate, 75);
    assert.equal(result.offerRate, 25);
});

// Test 5: Status breakdown
test("Calculates application status breakdown", () => {
    const result = calculateAnalytics(sampleApplications);

    assert.deepEqual(result.statusBreakdown, {
        Applied: 1,
        Interviewing: 1,
        Offer: 1,
        Rejected: 1,
        Saved: 1
    });
});

// Test 6: Employment type breakdown
test("Calculates employment type breakdown", () => {
    const result = calculateAnalytics(sampleApplications);

    assert.deepEqual(result.employmentTypeBreakdown, {
        Internship: 4,
        "Full-time": 1
    });
});

// Test 7: Monthly application activity
test("Calculates monthly application activity", () => {
    const result = calculateAnalytics(sampleApplications);

    assert.deepEqual(result.applicationActivity, [
        { month: "2026-10", count: 1 },
        { month: "2026-11", count: 3 }
    ]);
});