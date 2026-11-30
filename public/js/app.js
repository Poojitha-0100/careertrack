"use strict";

// API endpoint
const API_URL = "/api/applications";

// Application state
const state = {
    applications: [],
    analytics: null,
    reminders: [],
    currentPage: "dashboard"
};

// Store chart instances
const charts = {
    dashboardStatus: null,
    applicationActivity: null
};

// Page titles
const pageTitles = {
    dashboard: "Dashboard",
    applications: "Applications",
    deadlines: "Deadlines",
    analytics: "Analytics"
};

// Application form fields
const applicationFields = [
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

// Retrieve an HTML element by ID
function getElement(id) {
    return document.getElementById(id);
}

// Show or hide an element
function setVisibility(id, visible) {
    getElement(id).classList.toggle("d-none", !visible);
}

// Send requests to the backend API
async function apiRequest(endpoint = "", options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: "same-origin",
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Something went wrong. Please try again."
        );
    }

    return data;
}

// Retrieve workspace data from the backend
async function fetchWorkspaceData() {
    const [applications, analytics, reminders] = await Promise.all([
        apiRequest(),
        apiRequest("/analytics"),
        apiRequest("/deadlines")
    ]);

    state.applications = applications;
    state.analytics = analytics;
    state.reminders = reminders;
}

// Display a loading indicator
function setLoading(isLoading) {
    setVisibility("loadingState", isLoading);
}

// Display an error message
function showError(message) {
    getElement("errorMessage").textContent = message;
    setVisibility("errorState", true);
}

// Hide the error message
function clearError() {
    getElement("errorMessage").textContent = "";
    setVisibility("errorState", false);
}

// Display a toast notification
function showNotification(message, type = "success") {
    const toastElement = getElement("notificationToast");
    const toastIcon = getElement("toastIcon");

    getElement("toastTitle").textContent =
        type === "success" ? "Success" : "CareerTrack";

    getElement("toastMessage").textContent = message;

    toastIcon.className = type === "success"
        ? "bi bi-check-circle-fill text-success me-2"
        : "bi bi-exclamation-circle-fill text-danger me-2";

    const toast = bootstrap.Toast.getOrCreateInstance(toastElement);
    toast.show();
}

// Format stored dates for display
function formatDate(value) {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC"
    });
}

// Format dates for HTML date inputs
function formatDateInput(value) {
    return value ? value.slice(0, 10) : "";
}

// Escape user-provided text before rendering HTML
function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Switch between application pages
function navigateTo(page) {
    if (!Object.hasOwn(pageTitles, page)) {
        return;
    }

    state.currentPage = page;

    // Hide all pages
    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.add("d-none");
    });

    // Display the selected page
    setVisibility(`${page}Page`, true);

    // Update active sidebar navigation item
    document.querySelectorAll(".sidebar-nav .nav-item").forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.page === page
        );
    });

    // Update the page title
    getElement("pageTitle").textContent = pageTitles[page];

    closeSidebar();

    // Scroll to the top of the page
    window.scrollTo(0, 0);
}

// Open the mobile sidebar
function openSidebar() {
    getElement("sidebar").classList.add("open");
    setVisibility("sidebarOverlay", true);
}

// Close the mobile sidebar
function closeSidebar() {
    getElement("sidebar").classList.remove("open");
    setVisibility("sidebarOverlay", false);
}

// Toggle the mobile sidebar
function toggleSidebar() {
    if (getElement("sidebar").classList.contains("open")) {
        closeSidebar();
    } else {
        openSidebar();
    }
}

// Display the current date
function displayCurrentDate() {
    getElement("currentDate").textContent =
        new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        });
}

// Register navigation event listeners
function initializeNavigation() {
    document.querySelectorAll("[data-page]").forEach(button => {
        button.addEventListener("click", () => {
            navigateTo(button.dataset.page);
        });
    });

    getElement("menuToggle").addEventListener(
        "click",
        toggleSidebar
    );

    getElement("sidebarOverlay").addEventListener(
        "click",
        closeSidebar
    );

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeSidebar();
        }
    });
}

// Generate a status badge
function renderStatusBadge(status) {
    const statusColors = {
        Saved: "secondary",
        Applied: "primary",
        Interviewing: "warning",
        Offer: "success",
        Accepted: "success",
        Rejected: "danger",
        Withdrawn: "secondary"
    };

    const color = Object.hasOwn(statusColors, status)
        ? statusColors[status]
        : "secondary";

    return `
        <span class="badge rounded-pill text-bg-${color}">
            ${escapeHtml(status)}
        </span>
    `;
}

// Update dashboard statistics
function renderDashboardStats() {
    const analytics = state.analytics;

    getElement("totalApplications").textContent =
        analytics.totalApplications;

    getElement("submittedApplications").textContent =
        analytics.submittedApplications;

    getElement("totalInterviews").textContent =
        analytics.totalInterviews;

    getElement("totalOffers").textContent =
        analytics.totalOffers;

    getElement("deadlineBadge").textContent =
        state.reminders.length;
}

// Display recent applications
function renderRecentApplications() {
    const applications = state.applications.slice(0, 5);

    const tableBody = getElement("recentApplicationsBody");

    tableBody.innerHTML = applications.map(application => `
        <tr>
            <td>
                <strong>${escapeHtml(application.company)}</strong>
            </td>
            <td>${escapeHtml(application.jobTitle)}</td>
            <td>${renderStatusBadge(application.status)}</td>
            <td>${formatDate(application.appliedDate)}</td>
        </tr>
    `).join("");

    setVisibility(
        "recentApplicationsEmpty",
        applications.length === 0
    );
}

// Render the dashboard application status chart
function renderDashboardStatusChart() {
    const canvas = getElement("dashboardStatusChart");

    const statuses = [
        "Saved",
        "Applied",
        "Interviewing",
        "Offer",
        "Rejected"
    ];

    // Count applications for each status
    const counts = statuses.map(status =>
        state.applications.filter(
            application => application.status === status
        ).length
    );

    // Destroy the previous chart before creating a new one
    if (charts.dashboardStatus) {
        charts.dashboardStatus.destroy();
    }

    const hasApplications = state.applications.length > 0;

    charts.dashboardStatus = new Chart(canvas, {
        type: "doughnut",

        data: {
            labels: hasApplications
                ? statuses
                : ["No applications"],

            datasets: [{
                data: hasApplications ? counts : [1],

                backgroundColor: hasApplications
                    ? [
                        "#6c757d",
                        "#0d6efd",
                        "#ffc107",
                        "#198754",
                        "#dc3545"
                    ]
                    : ["#e2e8f0"],

                borderWidth: 3,
                borderColor: "#ffffff",
                hoverOffset: 6
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "70%",

            plugins: {
                legend: {
                    position: "bottom",

                    labels: {
                        usePointStyle: true,
                        padding: 20,

                        font: {
                            size: 12
                        }
                    }
                },

                tooltip: {
                    enabled: hasApplications
                }
            }
        }
    });
}

// Render dashboard content
function renderDashboard() {
    renderDashboardStats();
    renderRecentApplications();
    renderDashboardReminders();
    renderDashboardStatusChart();
}

// Render monthly application activity
function renderApplicationActivityChart() {
    const activity = state.analytics.applicationActivity;
    const canvas = getElement("applicationActivityChart");

    // Destroy the previous chart
    if (charts.applicationActivity) {
        charts.applicationActivity.destroy();
        charts.applicationActivity = null;
    }

    // Handle missing application dates
    const hasActivity = activity.length > 0;

    setVisibility("activityChartEmpty", !hasActivity);
    canvas.parentElement.classList.toggle("d-none", !hasActivity);

    if (!hasActivity) {
        return;
    }

    // Format month labels
    const labels = activity.map(item => {
        const [year, month] = item.month.split("-");

        return new Date(year, Number(month) - 1, 1)
            .toLocaleDateString("en-US", {
                month: "short",
                year: "numeric"
            });
    });

    const counts = activity.map(item => item.count);

    // Create the activity chart
    charts.applicationActivity = new Chart(canvas, {
        type: "bar",

        data: {
            labels: labels,
            datasets: [{
                label: "Applications Submitted",
                data: counts,
                backgroundColor: "#4f46e5",
                borderRadius: 6,
                maxBarThickness: 70
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                },

                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Render the analytics page
function renderAnalytics() {
    const analytics = state.analytics;

    getElement("interviewRate").textContent =
        `${analytics.interviewRate}%`;

    getElement("offerRate").textContent =
        `${analytics.offerRate}%`;

    const hasApplications =
        analytics.totalApplications > 0;

    setVisibility("analyticsEmpty", !hasApplications);
    setVisibility("analyticsCharts", hasApplications);

    renderApplicationActivityChart();
}

// Load and display workspace data
async function loadWorkspace() {
    setLoading(true);
    clearError();

    try {
        await fetchWorkspaceData();

        renderDashboard();
        renderDeadlines();
        filterApplications();
        renderAnalytics();

    } catch (error) {
        showError(error.message);
    } finally {
        setLoading(false);
    }
}

// Check whether a reminder is a follow-up
function isFollowUp(reminder) {
    return reminder.type.toLowerCase().includes("follow-up");
}

// Format the time remaining for a reminder
function formatDaysRemaining(days) {
    if (days < 0) {
        const overdueDays = Math.abs(days);

        return `${overdueDays} day${overdueDays === 1 ? "" : "s"} overdue`;
    }

    if (days === 0) {
        return "Today";
    }

    if (days === 1) {
        return "Tomorrow";
    }

    return `In ${days} days`;
}

// Generate a reminder priority badge
function renderPriorityBadge(priority) {
    const priorityColors = {
        High: "danger",
        Medium: "warning",
        Low: "success"
    };

    const color = Object.hasOwn(priorityColors, priority)
        ? priorityColors[priority]
        : "secondary";

    return `
        <span class="badge rounded-pill text-bg-${color}">
            ${escapeHtml(priority)} Priority
        </span>
    `;
}

// Generate the HTML for an individual reminder
function renderReminder(reminder) {
    let icon = "bi-calendar-event";
    let iconColor = "text-primary";

    if (reminder.overdue) {
        icon = "bi-exclamation-circle";
        iconColor = "text-danger";
    } else if (reminder.type === "Interview") {
        icon = "bi-people";
        iconColor = "text-warning";
    } else if (isFollowUp(reminder)) {
        icon = "bi-envelope";
        iconColor = "text-primary";
    }

    return `
        <div class="border rounded-3 p-3 mb-3">
            <div class="d-flex align-items-start gap-3">

                <div class="fs-4 ${iconColor}">
                    <i class="bi ${icon}"></i>
                </div>

                <div class="flex-grow-1">

                    <div class="d-flex flex-wrap
                                justify-content-between
                                align-items-center gap-2">

                        <strong>
                            ${escapeHtml(reminder.company)}
                        </strong>

                        ${renderPriorityBadge(reminder.priority)}

                    </div>

                    <div class="text-secondary small mt-1">
                        ${escapeHtml(reminder.jobTitle)}
                    </div>

                    <div class="small fw-semibold mt-2">
                        ${escapeHtml(reminder.type)}
                    </div>

                    <div class="small text-secondary mt-1">
                        ${escapeHtml(reminder.message)}
                    </div>

                    <div class="d-flex flex-wrap gap-3 mt-2 small">

                        <span class="text-secondary">
                            <i class="bi bi-calendar3 me-1"></i>
                            ${formatDate(reminder.date)}
                        </span>

                        <span class="${reminder.overdue
                            ? "text-danger"
                            : "text-primary"} fw-semibold">

                            ${formatDaysRemaining(reminder.daysRemaining)}

                        </span>

                    </div>

                </div>

            </div>
        </div>
    `;
}

// Display reminders on the dashboard
function renderDashboardReminders() {
    const reminders = state.reminders.slice(0, 4);

    getElement("dashboardReminders").innerHTML =
        reminders.map(renderReminder).join("");

    setVisibility(
        "dashboardRemindersEmpty",
        reminders.length === 0
    );
}

// Update statistics on the Deadlines page
function renderDeadlineStats() {
    const reminders = state.reminders;

    const overdue = reminders.filter(
        reminder => reminder.overdue
    );

    const upcoming = reminders.filter(
        reminder => !reminder.overdue && !isFollowUp(reminder)
    );

    const followUps = reminders.filter(isFollowUp);

    getElement("overdueCount").textContent =
        overdue.length;

    getElement("upcomingCount").textContent =
        upcoming.length;

    getElement("followUpCount").textContent =
        followUps.length;
}

// Display reminders based on the selected filter
function renderRemindersList() {
    const filter = getElement("reminderFilter").value;

    let reminders = state.reminders;

    if (filter === "overdue") {
        reminders = reminders.filter(
            reminder => reminder.overdue
        );
    } else if (filter === "followup") {
        reminders = reminders.filter(isFollowUp);
    } else if (filter) {
        reminders = reminders.filter(
            reminder => reminder.type === filter
        );
    }

    getElement("remindersList").innerHTML =
        reminders.map(renderReminder).join("");

    setVisibility(
        "remindersEmpty",
        reminders.length === 0
    );
}

// Render the Deadlines page
function renderDeadlines() {
    renderDeadlineStats();
    renderRemindersList();
}

// Initialize reminder filtering
function initializeReminderFilters() {
    getElement("reminderFilter").addEventListener(
        "change",
        renderRemindersList
    );
}

// Render the applications table
function renderApplications(applications = state.applications) {
    const tableBody = getElement("applicationsTableBody");
    const applicationCount = getElement("applicationCount");

    // Update the application count
    applicationCount.textContent =
        `${applications.length} ${applications.length === 1
            ? "application"
            : "applications"}`;

    // Clear existing table rows
    tableBody.innerHTML = "";

    // Handle an empty application list
    if (applications.length === 0) {
        setVisibility("applicationsEmpty", true);
        return;
    }

    setVisibility("applicationsEmpty", false);

    // Generate application rows
    tableBody.innerHTML = applications.map(application => `
        <tr>
            <td class="fw-semibold">
                ${escapeHtml(application.company)}
            </td>

            <td>
                ${escapeHtml(application.jobTitle)}
            </td>

            <td>
                ${escapeHtml(application.location || "—")}
            </td>

            <td>
                ${escapeHtml(application.employmentType)}
            </td>

            <td>
                ${renderStatusBadge(application.status)}
            </td>

            <td>
                ${formatDate(application.appliedDate)}
            </td>

            <td>
                ${formatDate(application.deadline)}
            </td>

            <td>
                <div class="d-flex gap-2">
                    <button
                        type="button"
                        class="btn btn-sm btn-outline-secondary"
                        data-action="view"
                        data-id="${escapeHtml(application._id)}"
                        title="View application"
                        aria-label="View application">
                        <i class="bi bi-eye"></i>
                    </button>

                    <button
                        type="button"
                        class="btn btn-sm btn-outline-primary"
                        data-action="edit"
                        data-id="${escapeHtml(application._id)}"
                        title="Edit application"
                        aria-label="Edit application">
                        <i class="bi bi-pencil"></i>
                    </button>

                    <button
                        type="button"
                        class="btn btn-sm btn-outline-danger"
                        data-action="delete"
                        data-id="${escapeHtml(application._id)}"
                        title="Delete application"
                        aria-label="Delete application">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join("");
}

// Filter and sort applications
function filterApplications() {
    const search = getElement("applicationSearch")
        .value.trim().toLowerCase();

    const status = getElement("statusFilter").value;
    const employmentType = getElement("employmentTypeFilter").value;
    const sortBy = getElement("applicationSort").value;

    // Filter applications
    const filteredApplications = state.applications.filter(application => {
        const searchableText = [
            application.company,
            application.jobTitle,
            application.location
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(search);

        const matchesStatus =
            !status || application.status === status;

        const matchesEmploymentType =
            !employmentType ||
            application.employmentType === employmentType;

        return matchesSearch &&
            matchesStatus &&
            matchesEmploymentType;
    });

    // Sort filtered applications
    switch (sortBy) {
        case "oldest":
            filteredApplications.sort((a, b) =>
                new Date(a.createdAt) - new Date(b.createdAt)
            );
            break;

        case "company":
            filteredApplications.sort((a, b) =>
                a.company.localeCompare(b.company)
            );
            break;

        case "deadline":
            filteredApplications.sort((a, b) => {
                if (!a.deadline && !b.deadline) return 0;
                if (!a.deadline) return 1;
                if (!b.deadline) return -1;

                return new Date(a.deadline) -
                    new Date(b.deadline);
            });
            break;

        case "appliedDate":
            filteredApplications.sort((a, b) => {
                if (!a.appliedDate && !b.appliedDate) return 0;
                if (!a.appliedDate) return 1;
                if (!b.appliedDate) return -1;

                return new Date(b.appliedDate) -
                    new Date(a.appliedDate);
            });
            break;

        case "newest":
        default:
            filteredApplications.sort((a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
            );
            break;
    }

    renderApplications(filteredApplications);
}

// Reset application filters
function clearApplicationFilters() {
    getElement("applicationSearch").value = "";
    getElement("statusFilter").value = "";
    getElement("employmentTypeFilter").value = "";
    getElement("applicationSort").value = "newest";

    filterApplications();
}

// Initialize application filter event listeners
function initializeApplicationFilters() {
    getElement("applicationSearch")
        .addEventListener("input", filterApplications);

    getElement("statusFilter")
        .addEventListener("change", filterApplications);

    getElement("employmentTypeFilter")
        .addEventListener("change", filterApplications);

    getElement("applicationSort")
        .addEventListener("change", filterApplications);

    getElement("clearFiltersBtn")
        .addEventListener("click", clearApplicationFilters);
}

// Open the modal for a new application
function openAddApplicationModal() {
    const form = getElement("applicationForm");

    // Reset form fields
    form.reset();

    // Clear any existing application ID
    getElement("applicationId").value = "";

    // Set default form values
    getElement("employmentType").value = "Internship";
    getElement("status").value = "Saved";

    // Update modal title and button
    getElement("applicationModalTitle").textContent =
        "Add Application";

    getElement("saveApplicationBtn").textContent =
        "Save Application";

    getElement("saveApplicationBtn").disabled = false;

    // Clear previous form errors
    getElement("applicationFormError").textContent = "";
    setVisibility("applicationFormError", false);

    // Open the Bootstrap modal
    const modal = bootstrap.Modal.getOrCreateInstance(
        getElement("applicationModal")
    );

    modal.show();
}

// Collect application form data
function getApplicationFormData() {
    return {
        company: document.getElementById("company").value.trim(),
        jobTitle: document.getElementById("jobTitle").value.trim(),
        location: document.getElementById("location").value.trim(),
        employmentType: document.getElementById("employmentType").value,
        status: document.getElementById("status").value,
        appliedDate: document.getElementById("appliedDate").value || null,
        deadline: document.getElementById("deadline").value || null,
        interviewDate: document.getElementById("interviewDate").value || null,
        followUpDate: document.getElementById("followUpDate").value || null,
        jobUrl: document.getElementById("jobUrl").value.trim(),
        notes: document.getElementById("notes").value.trim()
    };
}

// Validate application form data
function validateApplicationData(data) {
    if (!data.company) {
        return "Company name is required.";
    }

    if (!data.jobTitle) {
        return "Job title is required.";
    }

    if (!data.employmentType) {
        return "Employment type is required.";
    }

    if (!data.status) {
        return "Application status is required.";
    }

    if (data.jobUrl) {
        try {
            const url = new URL(data.jobUrl);

            if (!["http:", "https:"].includes(url.protocol)) {
                return "Please enter a valid job posting URL.";
            }
        } catch {
            return "Please enter a valid job posting URL.";
        }
    }

    return null;
}

// Save a new application or update an existing application
async function saveApplication(event) {
    event.preventDefault();

    const data = getApplicationFormData();
    const validationError = validateApplicationData(data);

    if (validationError) {
        alert(validationError);
        return;
    }

    const applicationId = document.getElementById("applicationId").value;

    const isEditing = Boolean(applicationId);

    const url = isEditing
        ? `/api/applications/${applicationId}`
        : "/api/applications";

    const method = isEditing ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Unable to save application."
            );
        }

        const modal = bootstrap.Modal.getInstance(
            document.getElementById("applicationModal")
        );

        if (modal) {
            modal.hide();
        }

        await loadWorkspace();

        alert(
            isEditing
                ? "Application updated successfully!"
                : "Application added successfully!"
        );

    } catch (error) {
        alert(error.message || "Something went wrong.");
    }
}

// Initialize application form submission
function initializeApplicationForm() {
    const form = document.getElementById("applicationForm");

    form.addEventListener("submit", saveApplication);
}

// Find an application by its ID
function findApplicationById(applicationId) {
    return state.applications.find(
        application => application._id === applicationId
    );
}

// Display application details
function viewApplication(applicationId) {
    const application = findApplicationById(applicationId);

    if (!application) {
        alert("Application not found.");
        return;
    }

    // Display basic application information
    getElement("viewCompany").textContent =
        application.company;

    getElement("viewJobTitle").textContent =
        application.jobTitle;

    getElement("viewStatus").innerHTML =
        renderStatusBadge(application.status);

    getElement("viewLocation").textContent =
        application.location || "Not provided";

    getElement("viewEmploymentType").textContent =
        application.employmentType;

    // Display application dates
    getElement("viewAppliedDate").textContent =
        formatDate(application.appliedDate);

    getElement("viewDeadline").textContent =
        formatDate(application.deadline);

    getElement("viewInterviewDate").textContent =
        formatDate(application.interviewDate);

    getElement("viewFollowUpDate").textContent =
        formatDate(application.followUpDate);

    // Display the job posting link
    const jobUrlContainer = getElement("viewJobUrl");

    jobUrlContainer.textContent = "Not provided";

    if (application.jobUrl) {
        try {
            const url = new URL(application.jobUrl);

            if (["http:", "https:"].includes(url.protocol)) {
                const link = document.createElement("a");

                link.href = url.href;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = "Open Job Posting";

                jobUrlContainer.textContent = "";
                jobUrlContainer.appendChild(link);
            }
        } catch {
            jobUrlContainer.textContent = "Invalid URL";
        }
    }

    // Display application notes
    getElement("viewNotes").textContent =
        application.notes || "No notes added.";

    // Open the application details modal
    const modal = bootstrap.Modal.getOrCreateInstance(
        getElement("viewApplicationModal")
    );

    modal.show();
}

// Open the modal to edit an existing application
function editApplication(applicationId) {
    const application = findApplicationById(applicationId);

    if (!application) {
        alert("Application not found.");
        return;
    }

    // Reset the form
    getElement("applicationForm").reset();

    // Store the ID of the application being edited
    getElement("applicationId").value = application._id;

    // Populate the form with existing application data
    applicationFields.forEach(field => {
        const element = getElement(field);

        if (element.type === "date") {
            element.value = formatDateInput(application[field]);
        } else {
            element.value = application[field] ?? "";
        }
    });

    // Update the modal title and save button
    getElement("applicationModalTitle").textContent =
        "Edit Application";

    getElement("saveApplicationBtn").textContent =
        "Update Application";

    getElement("saveApplicationBtn").disabled = false;

    // Clear previous form errors
    getElement("applicationFormError").textContent = "";
    setVisibility("applicationFormError", false);

    // Open the Bootstrap modal
    const modal = bootstrap.Modal.getOrCreateInstance(
        getElement("applicationModal")
    );

    modal.show();
}

// Open the delete confirmation modal
function openDeleteApplicationModal(applicationId) {
    const application = state.applications.find(
        application => application._id === applicationId
    );

    if (!application) {
        alert("Application not found.");
        return;
    }

    getElement("deleteApplicationId").value = application._id;

    getElement("deleteApplicationName").textContent =
        application.company;

    const modal = bootstrap.Modal.getOrCreateInstance(
        getElement("deleteModal")
    );

    modal.show();
}

// Delete an application
async function deleteApplication() {
    const applicationId =
        getElement("deleteApplicationId").value;

    if (!applicationId) {
        return;
    }

    const deleteButton = getElement("confirmDeleteBtn");

    deleteButton.disabled = true;

    try {
        const response = await fetch(
            `/api/applications/${applicationId}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            const result = await response.json();

            throw new Error(
                result.message || "Unable to delete application."
            );
        }

        const modal = bootstrap.Modal.getInstance(
            getElement("deleteModal")
        );

        if (modal) {
            modal.hide();
        }

        getElement("deleteApplicationId").value = "";

        await loadWorkspace();

        alert("Application deleted successfully!");

    } catch (error) {
        alert(error.message || "Something went wrong.");

    } finally {
        deleteButton.disabled = false;
    }
}

// Initialize delete confirmation button
function initializeDeleteApplication() {
    getElement("confirmDeleteBtn")
        .addEventListener("click", deleteApplication);
}

// Initialize application table action buttons
function initializeApplicationActions() {
    const tableBody = getElement("applicationsTableBody");

    tableBody.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-action]");

        if (!button) {
            return;
        }

        const applicationId = button.dataset.id;
        const action = button.dataset.action;

        switch (action) {
            case "view":
                viewApplication(applicationId);
                break;

            case "edit":
                editApplication(applicationId);
                break;

            case "delete":
                openDeleteApplicationModal(applicationId);
                break;
        }
    });
}

// Manage keyboard focus when modals open and close
function initializeModalAccessibility() {
    const modals = document.querySelectorAll(".modal");

    modals.forEach(modal => {
        let previousFocus = null;

        // Remember the element that opened the modal
        modal.addEventListener("show.bs.modal", function () {
            previousFocus = document.activeElement;
        });

        // Remove focus from elements inside the closing modal
        modal.addEventListener("hide.bs.modal", function () {
            const focusedElement = document.activeElement;

            if (modal.contains(focusedElement)) {
                focusedElement.blur();
            }
        });

        // Restore focus after the modal closes
        modal.addEventListener("hidden.bs.modal", function () {
            if (previousFocus && previousFocus.isConnected) {
                previousFocus.focus();
            }

            previousFocus = null;
        });
    });
}

// Initialize CareerTrack when the page loads
document.addEventListener("DOMContentLoaded", async function () {
    initializeNavigation();
    displayCurrentDate();
    initializeApplicationFilters();
    initializeApplicationForm();
    initializeModalAccessibility();
    initializeDeleteApplication();
    initializeApplicationActions();
    initializeReminderFilters();

    // Connect the main Add Application button
    getElement("addApplicationBtn")
        .addEventListener("click", openAddApplicationModal);

    // Connect the empty-state Add Application button
    getElement("emptyAddApplicationBtn")
        .addEventListener("click", openAddApplicationModal);

    await loadWorkspace();
});