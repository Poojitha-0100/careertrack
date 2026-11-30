// Calculate a percentage rounded to one decimal place
function calculatePercentage(count, total) {
    if (total === 0) {
        return 0;
    }

    return Math.round((count / total) * 1000) / 10;
}

// Calculate application analytics
function calculateAnalytics(applications) {
    const totalApplications = applications.length;

    const statusBreakdown = {};
    const employmentTypeBreakdown = {};
    const monthlyActivity = {};

    let submittedApplications = 0;
    let totalInterviews = 0;
    let totalOffers = 0;

    applications.forEach((application) => {

        // Count applications by status
        const status = application.status;

        statusBreakdown[status] =
            (statusBreakdown[status] || 0) + 1;

        // Count applications by employment type
        const employmentType = application.employmentType;

        employmentTypeBreakdown[employmentType] =
            (employmentTypeBreakdown[employmentType] || 0) + 1;

        // Count submitted applications
        if (application.appliedDate || status !== "Saved") {
            submittedApplications++;
        }

        // Count applications that reached the interview stage
        if (application.hasInterviewed) {
            totalInterviews++;
        }

        // Count applications that received an offer
        if (application.hasReceivedOffer) {
            totalOffers++;
        }

        // Group submitted applications by month
        if (application.appliedDate) {
            const date = new Date(application.appliedDate);

            if (!Number.isNaN(date.getTime())) {
                const month = date.toISOString().slice(0, 7);

                monthlyActivity[month] =
                    (monthlyActivity[month] || 0) + 1;
            }
        }
    });

    // Sort monthly activity chronologically
    const applicationActivity = Object.keys(monthlyActivity)
        .sort()
        .map((month) => ({
            month: month,
            count: monthlyActivity[month]
        }));

    return {
        totalApplications,
        submittedApplications,
        totalInterviews,
        totalOffers,

        interviewRate: calculatePercentage(
            totalInterviews,
            submittedApplications
        ),

        offerRate: calculatePercentage(
            totalOffers,
            submittedApplications
        ),

        statusBreakdown,
        employmentTypeBreakdown,
        applicationActivity
    };
}

module.exports = {
    calculateAnalytics,
    calculatePercentage
};