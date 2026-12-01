(function () {

    const OFFICER_API_URL = "http://127.0.0.1:8001";

    let allGrievances = [];

    // Dashboard elements
    const officerTotal = document.getElementById("officerTotal");
    const officerPending = document.getElementById("officerPending");
    const officerInProgress = document.getElementById("officerInProgress");
    const officerResolved = document.getElementById("officerResolved");

    const grievancesTable = document.getElementById("officerGrievances");
    const dashboardMessage = document.getElementById("officerDashboardMessage");

    const searchInput = document.getElementById("grievanceSearch");
    const statusFilter = document.getElementById("statusFilter");
    const priorityFilter = document.getElementById("priorityFilter");
    const refreshButton = document.getElementById("refreshGrievances");

    // Modal elements
    const grievanceDetailsModal =
        document.getElementById("grievanceDetailsModal");

    const grievanceDetailsContent =
        document.getElementById("grievanceDetailsContent");

    const closeGrievanceModal =
        document.getElementById("closeGrievanceModal");


    // Safely display API data
    function escapeHTML(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }


    // Get logged-in officer
    function getOfficer() {

        const officerData = localStorage.getItem("officer");

        if (!officerData) {
            window.location.href = "officer-login.html";
            return null;
        }

        try {
            const officer = JSON.parse(officerData);

            if (!officer.access_token) {
                localStorage.removeItem("officer");
                window.location.href = "officer-login.html";
                return null;
            }

            return officer;

        } catch (error) {
            localStorage.removeItem("officer");
            window.location.href = "officer-login.html";
            return null;
        }
    }


    // Display statistics
    function displayStatistics(statistics) {

        officerTotal.textContent = statistics.total ?? 0;
        officerPending.textContent = statistics.pending ?? 0;
        officerInProgress.textContent = statistics.in_progress ?? 0;
        officerResolved.textContent = statistics.resolved ?? 0;

    }


    // Display grievances in the table
    function displayGrievances(grievances) {

        if (!grievances.length) {

            grievancesTable.innerHTML = `
                <tr>
                    <td colspan="6" class="officer-message">
                        No grievances found.
                    </td>
                </tr>
            `;

            return;
        }

        grievancesTable.innerHTML = grievances.map(grievance => {

            const title = escapeHTML(grievance.title || "Untitled");
            const citizen = escapeHTML(
                grievance.citizen_name || "Unknown Citizen"
            );

            const description = escapeHTML(grievance.description || "");
            const grievanceId = escapeHTML(grievance.grievance_id);

            const category = escapeHTML(
                grievance.ai_category ||
                grievance.category ||
                "Unclassified"
            );

            const location = escapeHTML(
                grievance.location || "Not provided"
            );

            const priority = escapeHTML(
                grievance.priority || "Medium"
            );

            const status = escapeHTML(
                grievance.status || "Submitted"
            );

            return `
                <tr>

                    <td>
                        <strong>#${grievanceId} - ${title}</strong>
                        <br>
                        <small>${citizen}</small>
                        <br>
                        <small>${description}</small>
                    </td>

                    <td>${category}</td>

                    <td>${location}</td>

                    <td>
                        <strong>${priority}</strong>
                    </td>

                    <td>
                        <span class="officer-status">${status}</span>
                    </td>

                    <td>
                        <button
                            type="button"
                            class="view-details-btn"
                            data-grievance-id="${grievanceId}">
                            View Details
                        </button>
                    </td>

                </tr>
            `;

        }).join("");

    }


    // Search and filter grievances
    function filterGrievances() {

        const searchText = searchInput.value.toLowerCase().trim();
        const selectedStatus = statusFilter.value.toLowerCase();
        const selectedPriority = priorityFilter.value.toLowerCase();

        const filteredGrievances = allGrievances.filter(grievance => {

            const searchableText = [
                grievance.grievance_id,
                grievance.title,
                grievance.description,
                grievance.citizen_name,
                grievance.location,
                grievance.category,
                grievance.ai_category
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(searchText);

            const matchesStatus =
                !selectedStatus ||
                String(grievance.status || "").toLowerCase() === selectedStatus;

            const matchesPriority =
                !selectedPriority ||
                String(grievance.priority || "").toLowerCase() === selectedPriority;

            return matchesSearch && matchesStatus && matchesPriority;

        });

        displayGrievances(filteredGrievances);

    }


    // Load grievances from backend
    async function loadOfficerGrievances() {

        const officer = getOfficer();

        if (!officer) return;

        dashboardMessage.textContent =
            "Loading department grievances...";

        try {

            const response = await fetch(
                `${OFFICER_API_URL}/grievances/officer/my-grievances`,
                {
                    method: "GET",
                    headers: {
                        "Accept": "application/json",
                        "Authorization": `Bearer ${officer.access_token}`
                    }
                }
            );

            const data = await response.json();

            if (response.status === 401) {

                localStorage.removeItem("officer");

                window.location.href = "officer-login.html";
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.detail || "Unable to load grievances."
                );
            }

            allGrievances = data.grievances || [];

            document.getElementById("officerDepartment").textContent =
                officer.department_name ||
                `Department ${data.department_id}`;

            document.getElementById("officerName").textContent =
                officer.name || "Officer";

            document.getElementById("officerInitial").textContent =
                (officer.name || "O").charAt(0).toUpperCase();

            displayStatistics(data.statistics || {});

            filterGrievances();

            dashboardMessage.textContent =
                `Successfully loaded ${allGrievances.length} grievances.`;

        } catch (error) {

            console.error("Officer dashboard error:", error);

            dashboardMessage.textContent =
                error.message || "Unable to connect to server.";

        }

    }


    // View grievance details
    async function viewGrievanceDetails(grievanceId) {

        const officer = getOfficer();

        if (!officer) return;

        grievanceDetailsModal.style.display = "flex";

        grievanceDetailsContent.innerHTML =
            "<p>Loading grievance details...</p>";

        try {

            const response = await fetch(
                `${OFFICER_API_URL}/grievances/officer/grievances/${encodeURIComponent(grievanceId)}`,
                {
                    method: "GET",
                    headers: {
                        "Accept": "application/json",
                        "Authorization": `Bearer ${officer.access_token}`
                    }
                }
            );

            const data = await response.json();

            if (response.status === 401) {

                localStorage.removeItem("officer");
                window.location.href = "officer-login.html";
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.detail || "Unable to retrieve grievance details."
                );
            }

            const grievance = data.grievance;

            const allowedStatuses = [
                "Under Review",
                "In Progress",
                "Resolved",
                "Rejected"
            ];

            const currentStatus = allowedStatuses.includes(grievance.status)
                ? grievance.status
                : "";

            grievanceDetailsContent.innerHTML = `

                <div>

                    <p>
                        <strong>Grievance ID:</strong>
                        #${escapeHTML(grievance.grievance_id)}
                    </p>

                    <p>
                        <strong>Title:</strong>
                        ${escapeHTML(grievance.title)}
                    </p>

                    <p>
                        <strong>Citizen:</strong>
                        ${escapeHTML(grievance.citizen_name)}
                    </p>

                    <p>
                        <strong>Description:</strong>
                        ${escapeHTML(grievance.description)}
                    </p>

                    <p>
                        <strong>Category:</strong>
                        ${escapeHTML(grievance.ai_category || grievance.category)}
                    </p>

                    <p>
                        <strong>Location:</strong>
                        ${escapeHTML(grievance.location)}
                    </p>

                    <p>
                        <strong>Priority:</strong>
                        ${escapeHTML(grievance.priority)}
                    </p>

                    <p>
                        <strong>Current Status:</strong>
                        ${escapeHTML(grievance.status)}
                    </p>

                    <p>
                        <strong>Uploaded Image:</strong>
                        ${grievance.image_path
                            ? escapeHTML(grievance.image_path)
                            : "No image uploaded"}
                    </p>

                    <p>
                        <strong>Created At:</strong>
                        ${escapeHTML(grievance.created_at)}
                    </p>

                    <hr>

                    <h3>Update Grievance Status</h3>

                    <p>Select the new status:</p>

                    <select
                        id="newGrievanceStatus"
                        style="width:100%; padding:12px; margin-bottom:12px; border:1px solid #ccc; border-radius:6px;">

                        <option value="">-- Select New Status --</option>

                        <option value="Under Review"
                            ${currentStatus === "Under Review" ? "selected" : ""}>
                            Under Review
                        </option>

                        <option value="In Progress"
                            ${currentStatus === "In Progress" ? "selected" : ""}>
                            In Progress
                        </option>

                        <option value="Resolved"
                            ${currentStatus === "Resolved" ? "selected" : ""}>
                            Resolved
                        </option>

                        <option value="Rejected"
                            ${currentStatus === "Rejected" ? "selected" : ""}>
                            Rejected
                        </option>

                    </select>

                    <button
                        type="button"
                        id="saveGrievanceStatus"
                        data-grievance-id="${escapeHTML(grievance.grievance_id)}"
                        style="padding:12px 20px; background:#2563eb; color:white; border:none; border-radius:6px; cursor:pointer;">

                        Update Status

                    </button>

                    <p id="statusUpdateMessage" style="margin-top:12px;"></p>

                </div>

            `;

        } catch (error) {

            console.error("Grievance details error:", error);

            grievanceDetailsContent.innerHTML = `
                <p style="color:red;">
                    ${escapeHTML(error.message)}
                </p>
            `;

        }

    }


    // Update grievance status
    async function updateGrievanceStatus(grievanceId, newStatus) {

        const officer = getOfficer();

        if (!officer) return;

        const saveButton =
            document.getElementById("saveGrievanceStatus");

        const message =
            document.getElementById("statusUpdateMessage");

        saveButton.disabled = true;
        saveButton.textContent = "Updating...";

        message.textContent = "Saving new status...";
        message.style.color = "#2563eb";

        try {

            const response = await fetch(
                `${OFFICER_API_URL}/grievances/officer/grievances/${encodeURIComponent(grievanceId)}/status`,
                {
                    method: "PUT",

                    headers: {
                        "Accept": "application/json",
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${officer.access_token}`
                    },

                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            const data = await response.json();

            if (response.status === 401) {

                localStorage.removeItem("officer");

                window.location.href = "officer-login.html";
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.detail || "Unable to update grievance status."
                );
            }

            // Reload the dashboard table and statistics
            await loadOfficerGrievances();

            // Reload the modal with the updated status
            await viewGrievanceDetails(grievanceId);

            const updatedMessage =
                document.getElementById("statusUpdateMessage");

            if (updatedMessage) {
                updatedMessage.textContent =
                    "Status updated successfully!";

                updatedMessage.style.color = "green";
            }

        } catch (error) {

            console.error("Status update error:", error);

            message.textContent =
                error.message || "Could not update status.";

            message.style.color = "red";

            saveButton.disabled = false;
            saveButton.textContent = "Update Status";

        }

    }


    // Handle View Details button clicks
    grievancesTable.addEventListener("click", function (event) {

        const button = event.target.closest(".view-details-btn");

        if (!button) return;

        const grievanceId = button.dataset.grievanceId;

        viewGrievanceDetails(grievanceId);

    });


    // Handle Update Status button clicks
    grievanceDetailsContent.addEventListener("click", function (event) {

        const button = event.target.closest("#saveGrievanceStatus");

        if (!button) return;

        const grievanceId = button.dataset.grievanceId;

        const statusDropdown =
            document.getElementById("newGrievanceStatus");

        const newStatus = statusDropdown.value;

        if (!newStatus) {
            alert("Please select a new status first.");
            return;
        }

        updateGrievanceStatus(grievanceId, newStatus);

    });


    // Close modal
    closeGrievanceModal.addEventListener("click", function () {

        grievanceDetailsModal.style.display = "none";

    });


    // Close modal when clicking outside
    grievanceDetailsModal.addEventListener("click", function (event) {

        if (event.target === grievanceDetailsModal) {
            grievanceDetailsModal.style.display = "none";
        }

    });


    // Search
    searchInput.addEventListener("input", filterGrievances);

    // Status filter
    statusFilter.addEventListener("change", filterGrievances);

    // Priority filter
    priorityFilter.addEventListener("change", filterGrievances);

    // Refresh
    refreshButton.addEventListener("click", loadOfficerGrievances);


    // Load dashboard when page opens
    loadOfficerGrievances();

})();
