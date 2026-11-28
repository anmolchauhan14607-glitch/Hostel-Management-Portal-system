/* =========================================
   HOSTELPASS - VISITOR MANAGEMENT PORTAL
   STEP 4: COMPLETE JAVASCRIPT
========================================= */

// 1. SELECT HTML ELEMENTS

const visitorForm = document.getElementById("visitorForm");

const totalVisitors = document.getElementById("totalVisitors");
const pendingVisitors = document.getElementById("pendingVisitors");
const approvedVisitors = document.getElementById("approvedVisitors");
const rejectedVisitors = document.getElementById("rejectedVisitors");

const recentVisitorsTable = document.getElementById("recentVisitorsTable");
const visitorTableBody = document.getElementById("visitorTableBody");
const approvalTableBody = document.getElementById("approvalTableBody");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

const recordCount = document.getElementById("recordCount");
const pendingCount = document.getElementById("pendingCount");

const toast = document.getElementById("toast");

const pageTitle = document.getElementById("pageTitle");


// 2. LOAD DATA FROM LOCAL STORAGE

let visitors = [];

try {
    const savedVisitors = localStorage.getItem("hostelVisitors");
    const parsedVisitors = savedVisitors ? JSON.parse(savedVisitors) : [];

    if (Array.isArray(parsedVisitors)) {
        visitors = parsedVisitors;
    }
} catch (error) {
    console.error("Unable to load visitor records:", error);
    visitors = [];
}


// 3. SAVE DATA

function saveVisitors() {
    try {
        localStorage.setItem("hostelVisitors", JSON.stringify(visitors));
    } catch (error) {
        showToast("Unable to save data in this browser.");
        console.error(error);
    }
}


// 4. SHOW NOTIFICATION

let toastTimer;

function showToast(message) {

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}


// 5. FORMAT DATE

function formatDate(dateString) {

    if (!dateString) return "-";

    const date = new Date(dateString + "T00:00:00");

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// 6. ESCAPE USER INPUT BEFORE DISPLAYING IT

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


// 7. GET STATUS BADGE

function getStatusBadge(status) {

    const safeStatus = escapeHTML(status);

    return `<span class="status ${safeStatus.toLowerCase()}">
        ${safeStatus}
    </span>`;
}


// 8. UPDATE DASHBOARD STATISTICS

function updateDashboard() {

    const total = visitors.length;

    const pending = visitors.filter(
        visitor => visitor.status === "Pending"
    ).length;

    const approved = visitors.filter(
        visitor => visitor.status === "Approved"
    ).length;

    const rejected = visitors.filter(
        visitor => visitor.status === "Rejected"
    ).length;

    totalVisitors.textContent = total;
    pendingVisitors.textContent = pending;
    approvedVisitors.textContent = approved;
    rejectedVisitors.textContent = rejected;

    pendingCount.textContent = `${pending} Pending`;
}


// 9. DISPLAY RECENT VISITORS

function displayRecentVisitors() {

    const recentVisitors = [...visitors]
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 5);

    if (recentVisitors.length === 0) {

        recentVisitorsTable.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    No visitor requests yet.
                </td>
            </tr>
        `;

        return;
    }

    recentVisitorsTable.innerHTML = recentVisitors.map(visitor => `

        <tr>
            <td>${escapeHTML(visitor.visitorName)}</td>
            <td>${escapeHTML(visitor.studentName)}</td>
            <td>${formatDate(visitor.visitDate)}</td>
            <td>${escapeHTML(visitor.purpose)}</td>
            <td>${getStatusBadge(visitor.status)}</td>
        </tr>

    `).join("");
}


// 10. DISPLAY ALL VISITOR RECORDS

function displayVisitorRecords() {

    const searchTerm = searchInput.value.trim().toLowerCase();

    const selectedStatus = statusFilter.value;

    const filteredVisitors = visitors.filter(visitor => {

        const searchableText = [
            visitor.visitorName,
            visitor.phone,
            visitor.studentName,
            visitor.registrationNo,
            visitor.hostelBlock,
            visitor.roomNumber,
            visitor.purpose
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(searchTerm);

        const matchesStatus =
            selectedStatus === "All" ||
            visitor.status === selectedStatus;

        return matchesSearch && matchesStatus;

    });

    if (filteredVisitors.length === 0) {

        visitorTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">
                    No matching visitor records found.
                </td>
            </tr>
        `;

    } else {

        visitorTableBody.innerHTML = filteredVisitors.map(visitor => `

            <tr>

                <td>${escapeHTML(visitor.visitorName)}</td>

                <td>${escapeHTML(visitor.phone)}</td>

                <td>${escapeHTML(visitor.studentName)}</td>

                <td>
                    ${escapeHTML(visitor.hostelBlock)}
                    / ${escapeHTML(visitor.roomNumber)}
                </td>

                <td>${formatDate(visitor.visitDate)}</td>

                <td>${escapeHTML(visitor.purpose)}</td>

                <td>${getStatusBadge(visitor.status)}</td>

                <td>
                    <button
                        class="action-btn delete-btn"
                        data-action="delete"
                        data-id="${escapeHTML(visitor.id)}"
                        type="button">
                        <i class="fa-solid fa-trash"></i>
                        Delete
                    </button>
                </td>

            </tr>

        `).join("");

    }

    recordCount.textContent =
        `Showing ${filteredVisitors.length} of ${visitors.length} records`;

}


// 11. DISPLAY PENDING APPROVAL REQUESTS

function displayApprovals() {

    const pendingRequests = visitors.filter(
        visitor => visitor.status === "Pending"
    );

    if (pendingRequests.length === 0) {

        approvalTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    No pending requests.
                </td>
            </tr>
        `;

        return;
    }

    approvalTableBody.innerHTML = pendingRequests.map(visitor => `

        <tr>

            <td>${escapeHTML(visitor.visitorName)}</td>

            <td>${escapeHTML(visitor.studentName)}</td>

            <td>${formatDate(visitor.visitDate)}</td>

            <td>${escapeHTML(visitor.purpose)}</td>

            <td>

                <button
                    class="action-btn approve-btn"
                    data-action="approve"
                    data-id="${escapeHTML(visitor.id)}"
                    type="button">
                    Approve
                </button>

                <button
                    class="action-btn reject-btn"
                    data-action="reject"
                    data-id="${escapeHTML(visitor.id)}"
                    type="button">
                    Reject
                </button>

            </td>

        </tr>

    `).join("");

}


// 12. REFRESH ALL SECTIONS

function refreshDashboard() {

    updateDashboard();

    displayRecentVisitors();

    displayVisitorRecords();

    displayApprovals();

}


// 13. SUBMIT NEW VISITOR REQUEST

visitorForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const visitorName =
        document.getElementById("visitorName").value.trim();

    const phone =
        document.getElementById("visitorPhone").value.trim();

    const studentName =
        document.getElementById("studentName").value.trim();

    const registrationNo =
        document.getElementById("registrationNo").value.trim();

    const hostelBlock =
        document.getElementById("hostelBlock").value;

    const roomNumber =
        document.getElementById("roomNumber").value.trim();

    const visitDate =
        document.getElementById("visitDate").value;

    const visitTime =
        document.getElementById("visitTime").value;

    const purpose =
        document.getElementById("visitPurpose").value;

    const notes =
        document.getElementById("additionalNotes").value.trim();


    // Validate mobile number

    if (!/^[6-9]\d{9}$/.test(phone)) {
        showToast("Please enter a valid 10-digit mobile number.");
        return;
    }


    // Validate visit date

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selectedDate = new Date(visitDate + "T00:00:00");

    if (!visitDate || Number.isNaN(selectedDate.getTime())) {
        showToast("Please select a valid visit date.");
        return;
    }

    if (selectedDate < today) {
        showToast("Visit date cannot be in the past.");
        return;
    }


    // Create visitor object

    const newVisitor = {

        id: Date.now().toString() + Math.random().toString(36).slice(2, 7),

        visitorName,
        phone,
        studentName,
        registrationNo,
        hostelBlock,
        roomNumber,
        visitDate,
        visitTime,
        purpose,
        notes,

        status: "Pending",

        createdAt: Date.now()

    };


    // Add visitor

    visitors.unshift(newVisitor);

    saveVisitors();

    refreshDashboard();

    visitorForm.reset();

    showToast("Visitor request submitted successfully!");

    showSection("visitors");

});


// 14. APPROVE OR REJECT REQUESTS

approvalTableBody.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    const visitor = visitors.find(
        item => item.id === id
    );

    if (!visitor || visitor.status !== "Pending") return;

    if (action === "approve") {

        visitor.status = "Approved";

        showToast("Visitor request approved successfully!");

    } else if (action === "reject") {

        visitor.status = "Rejected";

        showToast("Visitor request rejected.");

    } else {

        return;

    }

    saveVisitors();

    refreshDashboard();

});


// 15. DELETE VISITOR RECORDS

visitorTableBody.addEventListener("click", function(event) {

    const button = event.target.closest(
        'button[data-action="delete"]'
    );

    if (!button) return;

    const id = button.dataset.id;

    const visitor = visitors.find(
        item => item.id === id
    );

    if (!visitor) return;

    const confirmed = confirm(
        `Are you sure you want to delete the record for ${visitor.visitorName}?`
    );

    if (!confirmed) return;

    visitors = visitors.filter(
        item => item.id !== id
    );

    saveVisitors();

    refreshDashboard();

    showToast("Visitor record deleted successfully!");

});


// 16. SEARCH VISITOR RECORDS

searchInput.addEventListener("input", function() {

    displayVisitorRecords();

});


// 17. FILTER VISITORS BY STATUS

statusFilter.addEventListener("change", function() {

    displayVisitorRecords();

});


// 18. NAVIGATION BETWEEN SECTIONS

function showSection(sectionId) {

    const sections = document.querySelectorAll(".page-section");

    const navLinks = document.querySelectorAll(".nav-link");

    sections.forEach(section => {

        section.classList.toggle(
            "hidden",
            section.id !== sectionId
        );

    });

    navLinks.forEach(link => {

        link.classList.toggle(
            "active",
            link.dataset.section === sectionId
        );

    });

    const titles = {
        dashboard: "Dashboard",
        request: "New Visitor Request",
        visitors: "Visitor Records",
        approvals: "Visitor Approvals"
    };

    pageTitle.textContent = titles[sectionId] || "Dashboard";

}


// 19. SIDEBAR NAVIGATION

document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        showSection(this.dataset.section);

    });

});


// 20. NEW REQUEST BUTTON

document.getElementById("newRequestBtn").addEventListener("click", function() {

    showSection("request");

});


// 21. VIEW ALL BUTTON

document.getElementById("viewAllBtn").addEventListener("click", function() {

    showSection("visitors");

});


// 22. INITIALIZE APPLICATION

refreshDashboard();

showSection("dashboard");

console.log("HostelPass Visitor Management Portal loaded successfully!");