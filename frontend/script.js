
const API_URL = "http://localhost:8080/api/requests";

let allRequests = [];

// Run when the page loads
document.addEventListener("DOMContentLoaded", function () {
    loadRequests();
    setupCreateRequestForm();

    document.getElementById("searchInput")
        .addEventListener("input", searchRequests);

    document.getElementById("cancelEdit")
        .addEventListener("click", cancelEdit);
});

// Fetch all requests
async function loadRequests() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch requests");
        }

        allRequests = await response.json();

        displayRequests(allRequests);
        updateDashboard(allRequests);

    } catch (error) {
        console.error(error);
        showMessage(error.message, true);
    }
}

// Display requests
function displayRequests(requests) {
    const tableBody = document.getElementById("requestTableBody");

    tableBody.innerHTML = "";

    if (requests.length === 0) {
        tableBody.innerHTML =
            `<tr><td colspan="6">No requests found.</td></tr>`;
        return;
    }

    requests.forEach(function (request) {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${request.id}</td>
            <td>${escapeHTML(request.title)}</td>
            <td>${escapeHTML(request.category)}</td>
            <td>${escapeHTML(request.priority)}</td>
            <td>${escapeHTML(request.status)}</td>
            <td>
                <button type="button"
                    onclick="editRequest(${request.id})">
                    Edit
                </button>

                <button type="button"
                    onclick="changeStatus(${request.id})">
                    Change Status
                </button>

                <button type="button"
                    onclick="deleteRequest(${request.id})">
                    Delete
                </button>
            </td>
        `;

        tableBody.appendChild(row);
    });
}

// Escape user-provided text before inserting it into HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character];
    });
}

// Update dashboard
function updateDashboard(requests) {
    document.getElementById("totalRequests").textContent =
        requests.length;

    document.getElementById("openRequests").textContent =
        requests.filter(r => r.status === "OPEN").length;

    document.getElementById("progressRequests").textContent =
        requests.filter(r => r.status === "IN_PROGRESS").length;

    document.getElementById("resolvedRequests").textContent =
        requests.filter(r => r.status === "RESOLVED").length;
}

// Show messages
function showMessage(message, isError = false) {
    const messageElement = document.getElementById("message");

    messageElement.textContent = message;
    messageElement.style.color = isError ? "red" : "green";
}

// CREATE operation
function setupCreateRequestForm() {
    const requestForm = document.getElementById("requestForm");

    requestForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const editId =
            document.getElementById("editId").value;

        const requestData = {
            title: document.getElementById("title").value.trim(),
            description: document.getElementById("description").value.trim(),
            category: document.getElementById("category").value,
            priority: document.getElementById("priority").value
        };

        try {
            let response;

            // If editId exists, perform UPDATE
            if (editId) {
                const existingRequest = allRequests.find(
                    r => r.id === Number(editId)
                );

                if (!existingRequest) {
                    throw new Error("Request not found");
                }

                requestData.status = existingRequest.status;

                response = await fetch(`${API_URL}/${editId}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(requestData)
                });
            } else {
                // Otherwise, perform CREATE
                response = await fetch(API_URL, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(requestData)
                });
            }

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Operation failed");
            }

            showMessage(result.message || "Operation successful!");

            requestForm.reset();
            cancelEdit();
            await loadRequests();

        } catch (error) {
            console.error(error);
            showMessage(error.message, true);
        }
    });
}

// EDIT operation
function editRequest(id) {
    const request = allRequests.find(r => r.id === id);

    if (!request) {
        showMessage("Request not found", true);
        return;
    }

    document.getElementById("editId").value = request.id;
    document.getElementById("title").value = request.title;
    document.getElementById("description").value =
        request.description || "";
    document.getElementById("category").value = request.category;
    document.getElementById("priority").value = request.priority;

    document.getElementById("formHeading").textContent =
        "Edit Support Request";

    document.getElementById("submitButton").textContent =
        "Update Request";

    document.getElementById("cancelEdit").style.display =
        "inline-block";

    document.getElementById("requestForm").scrollIntoView({
        behavior: "smooth"
    });
}

// Cancel editing
function cancelEdit() {
    document.getElementById("requestForm").reset();
    document.getElementById("editId").value = "";

    document.getElementById("formHeading").textContent =
        "Create Support Request";

    document.getElementById("submitButton").textContent =
        "Create Request";

    document.getElementById("cancelEdit").style.display =
        "none";
}

// UPDATE STATUS operation
async function changeStatus(id) {
    const request = allRequests.find(r => r.id === id);

    if (!request) {
        showMessage("Request not found", true);
        return;
    }

    const newStatus = prompt(
        "Enter new status: OPEN, IN_PROGRESS or RESOLVED",
        request.status
    );

    if (newStatus === null) {
        return;
    }

    const allowedStatuses = ["OPEN", "IN_PROGRESS", "RESOLVED"];
    const status = newStatus.trim().toUpperCase();

    if (!allowedStatuses.includes(status)) {
        showMessage("Invalid status entered", true);
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/${id}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    status: status
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Status update failed");
        }

        showMessage(result.message || "Status updated successfully!");
        await loadRequests();

    } catch (error) {
        console.error(error);
        showMessage(error.message, true);
    }
}

// DELETE operation
async function deleteRequest(id) {
    const confirmed = confirm(
        "Are you sure you want to delete request ID " + id + "?"
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Delete failed");
        }

        showMessage(result.message || "Request deleted successfully!");
        await loadRequests();

    } catch (error) {
        console.error(error);
        showMessage(error.message, true);
    }
}

// SEARCH operation
function searchRequests() {
    const searchValue = document.getElementById("searchInput")
        .value.trim().toLowerCase();

    const filteredRequests = allRequests.filter(function (request) {
        return (
            String(request.id).includes(searchValue) ||
            String(request.title).toLowerCase().includes(searchValue)
        );
    });

    displayRequests(filteredRequests);
}
