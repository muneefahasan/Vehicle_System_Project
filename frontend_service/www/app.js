// Import all our API URLs
console.log("App.js Loaded v4.9 - Profile Feature Enabled");
import {
    LOGIN_URL,
    GET_ME_URL,
    CREATE_USER_URL,
    LIST_USERS_URL,
    RECOGNIZE_PLATE_URL,
    GET_VEHICLE_BY_PLATE_URL,
    GET_VEHICLE_BY_LICENSE_URL,
    CREATE_VEHICLE_URL,
    RENEW_LICENSE_URL,
    SAVE_VEHICLE_URL,
    GET_SAVED_VEHICLES_URL,
    MY_VEHICLES_URL,
    UPDATE_PROFILE_URL,
    SCAN_LOGS_URL
} from './api.js?v=1.2';

// === ROLE SELECTION STATE ===
let selectedRole = null;

function initRoleSelection() {
    const roleCards = document.querySelectorAll(".role-card");
    const roleSelection = document.getElementById("role-selection");
    const loginContainer = document.getElementById("login-container");
    const backBtn = document.getElementById("back-to-roles");
    const roleBadge = document.getElementById("selected-role-badge");
    const roleDesc = document.getElementById("role-description");

    if (!roleCards.length || !roleSelection || !loginContainer) return;

    roleCards.forEach(card => {
        card.addEventListener("click", () => {
            selectedRole = card.getAttribute("data-role");
            const roleName = card.querySelector("h3").textContent;
            
            // --- Update UI for specific roles ---
            const idLabel = document.getElementById("login-id-label");
            const idInput = document.getElementById("username");
            
            if (selectedRole === "public") {
                idLabel.textContent = "Government ID (NIC)";
                idInput.placeholder = "e.g., 199204503456";
            } else if (selectedRole === "police") {
                idLabel.textContent = "Police ID";
                idInput.placeholder = "e.g., POL-887766";
            } else {
                idLabel.textContent = "System ID / Email";
                idInput.placeholder = "e.g., admin@dmt.gov.lk";
            }
            
            // UI Updates
            roleBadge.textContent = roleName;
            roleDesc.textContent = `Enter your ${roleName} credentials to continue.`;
            
            // Switch View (Force Explicit Display)
            roleSelection.style.display = "none";
            loginContainer.style.display = "block";
            loginContainer.classList.remove("hidden");
        });
    });

    if (backBtn) {
        backBtn.onclick = () => {
            loginContainer.style.display = "none";
            roleSelection.style.display = "block";
            loginContainer.classList.add("hidden");
        };
    }
}

// === HELPER FUNCTIONS ===

function getToken() {
    return sessionStorage.getItem("access_token");
}

function protectPage() {
    if (!getToken()) {
        window.location.href = "index.html";
        return false;
    }
    return true;
}

function logout() {
    sessionStorage.removeItem("access_token");
    window.location.href = "index.html";
}

async function fetchWithAuth(url, options = {}) {
    const token = getToken();
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options.headers,
    };
    const response = await fetch(url, { ...options, headers });
    if (response.status === 401) logout();
    return response;
}

async function fetchWithAuthFile(url, options = {}) {
    const token = getToken();
    const headers = {
        'Authorization': `Bearer ${token}`,
        ...options.headers,
    };
    const response = await fetch(url, { ...options, headers });
    if (response.status === 401) logout();
    return response;
}

// === TOAST NOTIFICATION SYSTEM ===

function showToast(title, message, type = "info", duration = 4000) {
    let overlay = document.getElementById("notification-overlay");

    // Create overlay if missing
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "notification-overlay";
        document.body.appendChild(overlay);
    }

    // Determine Icon
    let icon = "ℹ️";
    if (type === "success") icon = "✅";
    if (type === "error") icon = "❌";
    if (type === "warning") icon = "⚠️";

    // Set Class for Styling
    overlay.className = type;

    // Render HTML structure matching our new CSS
    overlay.innerHTML = `
        <div class="toast-content">
            <div class="toast-header">
                <span class="toast-icon">${icon}</span>
                <span class="toast-title">${title}</span>
                <button class="toast-close">&times;</button>
            </div>
            <div class="toast-message">${message}</div>
        </div>
    `;

    // Show Overlay
    setTimeout(() => overlay.classList.add("show"), 10);

    // Close Handler
    overlay.querySelector(".toast-close").onclick = () => {
        overlay.classList.remove("show");
    };

    // Auto Dismiss
    if (duration > 0) {
        setTimeout(() => {
            overlay.classList.remove("show");
        }, duration);
    }
}

// === CONFIRMATION MODAL SYSTEM ===

function showConfirmationModal(title, message, onConfirm) {
    let modal = document.getElementById("confirm-modal-container");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "confirm-modal-container";
        modal.innerHTML = `
            <div class="confirm-box">
                <h3 id="confirm-title">Are you sure?</h3>
                <p id="confirm-msg">This action cannot be undone.</p>
                <div class="confirm-actions">
                    <button class="confirm-btn confirm-no" id="confirm-cancel-btn">Cancel</button>
                    <button class="confirm-btn confirm-yes" id="confirm-ok-btn">Yes, Delete</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    // Update Content
    document.getElementById("confirm-title").textContent = title;
    document.getElementById("confirm-msg").textContent = message;

    const cancelBtn = document.getElementById("confirm-cancel-btn");
    const okBtn = document.getElementById("confirm-ok-btn");

    // Show Modal
    modal.classList.add("show");

    // Clean up old listeners (simple cloning trick to remove listeners)
    const newCancel = cancelBtn.cloneNode(true);
    cancelBtn.parentNode.replaceChild(newCancel, cancelBtn);

    const newOk = okBtn.cloneNode(true);
    okBtn.parentNode.replaceChild(newOk, okBtn);

    // Add new listeners
    newCancel.onclick = () => {
        modal.classList.remove("show");
    };

    newOk.onclick = async () => {
        modal.classList.remove("show");
        await onConfirm();
    };
}


// === LOGIN ===

async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const errorMsg = document.getElementById("error-msg");

    const formData = new URLSearchParams();
    formData.append("username", username);
    formData.append("password", password);
    formData.append("role", selectedRole); // STRICT: Send selected role to backend

    try {
        const response = await fetch(LOGIN_URL, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: formData,
        });
        const data = await response.json();
        
        // Backend already checks role now, but we verify again for safety
        if (!response.ok) throw new Error(data.detail || "Login failed");

        const token = data.access_token;
        
        // Secondary Frontend Check
        const meResponse = await fetch(GET_ME_URL, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const user = await meResponse.json();

        if (user.role !== selectedRole) {
            throw new Error("Access denied: Your account role does not match this portal.");
        }

        sessionStorage.setItem("access_token", token);
        window.location.href = "dashboard.html";
    } catch (error) {
        showToast("Login Failed", error.message, "error");
    }
}

// === DASHBOARD ===

export async function loadDashboard() {
    if (!protectPage()) return;

    try {
        const response = await fetchWithAuth(GET_ME_URL);
        const user = await response.json();
        const contentDiv = document.getElementById("dashboard-content");
        document.getElementById("user-email").textContent = user.nic;

        // Helper to add Notification Button (Only if NOT police)
        const headerControls = document.querySelector(".header-controls");
        const existingNotifBtn = document.getElementById("notification-btn");

        if (user.role === "police" || user.role === "dmt") {
            if (existingNotifBtn) existingNotifBtn.remove();
        } else if (!existingNotifBtn) {
            const notifBtn = document.createElement("button");
            notifBtn.id = "notification-btn";
            notifBtn.className = "notification-btn";
            notifBtn.innerHTML = 'Alerts <span id="notification-badge" class="notification-badge">0</span>';
            headerControls.insertBefore(notifBtn, document.getElementById("logout-btn"));
        }

        // Handle Profile Button
        const profileBtn = document.getElementById("profile-btn");
        if (profileBtn) {
            profileBtn.style.display = "block"; // Show it
            profileBtn.onclick = () => renderProfileView(user);
        }

        // Logout listener
        const logoutBtn = document.getElementById("logout-btn");
        if (logoutBtn) logoutBtn.addEventListener("click", logout);

        if (user.role === "dmt") {
            renderDmtDashboard(user);
        } else if (user.role === "police") {
            renderPoliceDashboard(user, contentDiv);
        } else {
            renderPublicDashboard(user, contentDiv);
        }
    } catch (error) {
        console.error("Error loading dashboard:", error);
    }
}

// === DMT ADMIN LOGIC (SPA) ===

function renderDmtDashboard(user) {
    const contentDiv = document.getElementById("dashboard-content");
    contentDiv.className = 'dmt-dash';
    contentDiv.innerHTML = `
        <h3 style="margin-bottom: 20px; color: #555;">Welcome, ${user.nic}</h3>
        <div class="card welcome-card">
            <h2>DMT Administration</h2>
            <p>Manage system users, vehicle registrations, and oversee platform operations.</p>
            <div class="admin-actions">
                <button id="btn-users">Go to User Management</button>
                <button id="btn-vehicle">Go to Vehicle Management</button>
                <button id="btn-renew">Go to Renew Vehicle</button>
            </div>
        </div>
    `;

    document.getElementById("btn-users").onclick = () => renderUserManagement(user);
    document.getElementById("btn-vehicle").onclick = () => renderVehicleRegistration(user);
    document.getElementById("btn-renew").onclick = () => renderLicenseRenewal(user);
}

// === PROFILE FLOW ===

function renderProfileView(user) {
    const contentDiv = document.getElementById("dashboard-content");
    contentDiv.className = 'profile-view';
    contentDiv.innerHTML = `
        <div class="card" style="max-width: 600px; margin: 0 auto;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
                <h2 style="margin: 0; color: var(--primary-color);">User Profile</h2>
                <button id="close-profile" class="back-btn" style="background: none; color: #666; border: none; padding: 0; box-shadow: none;">Back</button>
            </div>
            
            <div class="profile-details">
                <div class="detail-row" style="margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                    <span style="font-weight: 600; color: #666; width: 150px; display: inline-block;">Full Name</span>
                    <span style="font-weight: 500;">${user.full_name || 'Not Set'}</span>
                </div>
                <div class="detail-row" style="margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                    <span style="font-weight: 600; color: #666; width: 150px; display: inline-block;">Government ID</span>
                    <span style="font-weight: 500;">${user.nic}</span>
                </div>
                <div class="detail-row" style="margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                    <span style="font-weight: 600; color: #666; width: 150px; display: inline-block;">Account Role</span>
                    <span style="font-weight: 500; text-transform: uppercase; color: var(--primary-color);">${user.role}</span>
                </div>
                <div class="detail-row" style="margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                    <span style="font-weight: 600; color: #666; width: 150px; display: inline-block;">Phone Number</span>
                    <span style="font-weight: 500;">${user.phone || 'Not Set'}</span>
                </div>
                <div class="detail-row" style="margin-bottom: 25px;">
                    <span style="font-weight: 600; color: #666; width: 150px; display: inline-block;">Address</span>
                    <span style="font-weight: 500;">${user.address || 'Not Set'}</span>
                </div>
            </div>

            <div style="margin-top: 20px; display: flex; gap: 15px;">
                <button id="edit-profile-btn" style="flex: 1;">Edit Profile</button>
                <button id="cancel-view" style="flex: 1; background: #f8f9fa; color: #333; border: 1px solid #ddd; box-shadow: none;">Back to Dashboard</button>
            </div>
        </div>
    `;

    document.getElementById("close-profile").onclick = () => loadDashboard();
    document.getElementById("cancel-view").onclick = () => loadDashboard();
    document.getElementById("edit-profile-btn").onclick = () => renderProfileEditForm(user);
}

function renderProfileEditForm(user) {
    const contentDiv = document.getElementById("dashboard-content");
    contentDiv.className = 'profile-edit';
    contentDiv.innerHTML = `
        <div class="card" style="max-width: 600px; margin: 0 auto;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
                <h2 style="margin: 0; color: var(--primary-color);">Update Profile</h2>
                <button id="close-edit" class="back-btn" style="background: none; color: #666; border: none; padding: 0; box-shadow: none;">Back</button>
            </div>
            
            <form id="profile-form">
                <div class="input-group">
                    <label>Full Name</label>
                    <input type="text" id="p-name" value="${user.full_name || ''}" placeholder="Enter your full name">
                </div>
                
                <div class="input-group">
                    <label>Government ID (NIC)</label>
                    <input type="text" value="${user.nic}" disabled style="background: #f0f0f0; cursor: not-allowed;">
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                    <div class="input-group">
                        <label>Phone Number</label>
                        <input type="text" id="p-phone" value="${user.phone || ''}" placeholder="e.g., 0771234567">
                    </div>
                    <div class="input-group">
                        <label>New Password (Optional)</label>
                        <input type="password" id="p-password" placeholder="Leave blank to keep current">
                    </div>
                </div>

                <div class="input-group">
                    <label>Residential Address</label>
                    <textarea id="p-address" style="width: 100%; padding: 12px; border: 2px solid #e9ecef; border-radius: 10px; font-family: inherit; min-height: 80px;">${user.address || ''}</textarea>
                </div>

                <div style="margin-top: 20px; display: flex; gap: 15px;">
                    <button type="submit" style="flex: 2;">Save Changes</button>
                    <button type="button" id="cancel-edit" style="flex: 1; background: #f8f9fa; color: #333; border: 1px solid #ddd; box-shadow: none;">Cancel</button>
                </div>
            </form>
        </div>
    `;

    document.getElementById("close-edit").onclick = () => renderProfileView(user);
    document.getElementById("cancel-edit").onclick = () => renderProfileView(user);
    document.getElementById("profile-form").onsubmit = handleUpdateProfile;
}

async function handleUpdateProfile(e) {
    e.preventDefault();
    const fullName = document.getElementById("p-name").value.trim();
    const phone = document.getElementById("p-phone").value.trim();
    const address = document.getElementById("p-address").value.trim();
    const password = document.getElementById("p-password").value;

    const profileData = {
        full_name: fullName,
        phone: phone,
        address: address
    };
    if (password) profileData.password = password;

    try {
        const response = await fetchWithAuth(UPDATE_PROFILE_URL, {
            method: "PUT",
            body: JSON.stringify(profileData)
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.detail || "Failed to update profile");
        }

        showToast("Profile Updated", "Your personal details have been saved.", "success");
        loadDashboard(); // Refresh to show new data
    } catch (error) {
        showToast("Update Failed", error.message, "error");
    }
}

function renderUserManagement(user) {
    const contentDiv = document.getElementById("dashboard-content");
    contentDiv.innerHTML = `
        <button id="back-btn" class="back-btn">← Back to Menu</button>
        <div class="card">
            <h2>User Management</h2>
            <form id="create-user-form">
                <div class="input-group">
                    <label for="new-nic">Identifier (NIC / Police ID / Email)</label>
                    <input type="text" id="new-nic" placeholder="e.g., 200223245463" required>
                </div>
                <div class="input-group">
                    <label for="new-password">Password</label>
                    <input type="password" id="new-password" placeholder="Set a password" required>
                </div>
                <div class="input-group">
                    <label for="new-role">User Role</label>
                    <select id="new-role" required>
                        <option value="public">Public User</option>
                        <option value="police">Police Officer</option>
                        <option value="dmt">DMT Administrator</option>
                    </select>
                </div>
                <p id="create-error" class="error" style="text-align: center; color: red;"></p>
                <p id="create-success" class="success" style="text-align: center; color: green;"></p>
                <button type="submit" style="width: 100%;">Create User Account</button>
            </form>

            <div style="margin-top: 20px; border-top: 1px solid #eee; padding-top: 15px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <h3 style="margin: 0; font-size: 1em; color: #555;">System Users</h3>
                    <button id="load-users-btn" style="padding: 5px 10px; font-size: 0.8em;">Refresh</button>
                </div>
                <div class="table-wrapper" style="max-height: 300px; overflow-y: auto;">
                    <table id="users-table" style="font-size: 0.9em; width: 100%;">
                        <thead>
                            <tr>
                                <th>Identifier</th>
                                <th>Role</th>
                            </tr>
                        </thead>
                        <tbody id="users-table-body"></tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    document.getElementById("back-btn").onclick = () => renderDmtDashboard(user);
    document.getElementById("create-user-form").addEventListener("submit", handleCreateUser);
    document.getElementById("load-users-btn").addEventListener("click", loadAllUsers);
    loadAllUsers(); // Auto-load users
}

function renderVehicleRegistration(user) {
    const contentDiv = document.getElementById("dashboard-content");
    contentDiv.innerHTML = `
        <button id="back-btn" class="back-btn">← Back to Menu</button>
        <div class="card">
            <h2>Register New Vehicle</h2>
            <form id="create-vehicle-form">
                <div class="input-group">
                    <label>Vehicle Number (Plate)</label>
                    <input type="text" id="v-plate" placeholder="e.g., WP-CAB-1234" required>
                </div>
                <div class="input-group">
                    <label>Revenue License No</label>
                    <input type="text" id="v-license" required>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                    <div class="input-group">
                        <label>Class</label>
                        <input type="text" id="v-class" placeholder="e.g., Car" required>
                    </div>
                    <div class="input-group">
                        <label>Fuel</label>
                        <input type="text" id="v-fuel" placeholder="e.g., Petrol" required>
                    </div>
                </div>
                <div class="input-group">
                    <label>Owner Name</label>
                    <input type="text" id="v-owner" required>
                </div>
                <div class="input-group">
                    <label>Owner Address</label>
                    <input type="text" id="v-address" required>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                    <div class="input-group">
                        <label>NIC</label>
                        <input type="text" id="v-nic" required>
                    </div>
                    <div class="input-group">
                        <label>District</label>
                        <input type="text" id="v-district" required>
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                    <div class="input-group">
                        <label>Valid From</label>
                        <input type="date" id="v-valid-from" required>
                    </div>
                    <div class="input-group">
                        <label>Expiry</label>
                        <input type="date" id="v-expiry" required>
                    </div>
                </div>
                <p id="vehicle-error" class="error" style="color:red;"></p>
                <p id="vehicle-success" class="success" style="color:green;"></p>
                <button type="submit" style="width: 100%; background: #28a745;">Register Vehicle</button>
            </form>
        </div>
    `;

    document.getElementById("back-btn").onclick = () => renderDmtDashboard(user);
    document.getElementById("create-vehicle-form").addEventListener("submit", handleCreateVehicle);
}

function renderLicenseRenewal(user) {
    const contentDiv = document.getElementById("dashboard-content");
    contentDiv.innerHTML = `
        <button id="back-btn" class="back-btn">← Back to Menu</button>
        <div class="card">
            <h2>Renew License</h2>
            <form id="renew-license-form">
                <div class="input-group">
                    <label>Vehicle Number (Plate)</label>
                    <input type="text" id="renew-plate" placeholder="Enter Plate Number" required>
                </div>
                <div class="input-group">
                    <label>New Expiry Date</label>
                    <input type="date" id="renew-expiry" required>
                </div>
                <p id="renew-error" class="error" style="color:red;"></p>
                <p id="renew-success" class="success" style="color:green;"></p>
                <button type="submit" style="width: 100%; background: #007bff;">Renew License</button>
            </form>
        </div>
    `;

    document.getElementById("back-btn").onclick = () => renderDmtDashboard(user);
    document.getElementById("renew-license-form").addEventListener("submit", handleRenewLicense);
}

// === DMT ACTION HANDLERS ===

async function handleCreateUser(e) {
    e.preventDefault();
    const nic = document.getElementById("new-nic").value;
    const password = document.getElementById("new-password").value;
    const role = document.getElementById("new-role").value;
    const errorMsg = document.getElementById("create-error");
    const successMsg = document.getElementById("create-success");

    errorMsg.textContent = "";
    successMsg.textContent = "";

    try {
        const response = await fetchWithAuth(CREATE_USER_URL, {
            method: "POST",
            body: JSON.stringify({ nic, password, role })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || "Failed to create user");

        successMsg.textContent = `User ${data.nic} created successfully!`;
        if (role === "police" || role === "dmt") {
            showToast("User Created", `Created ${role} user: ${nic}`, "success", 3000);
        }
        e.target.reset();
        loadAllUsers();
    } catch (error) {
        errorMsg.textContent = error.message;
    }
}

async function handleCreateVehicle(e) {
    e.preventDefault();
    const errorMsg = document.getElementById("vehicle-error");
    const successMsg = document.getElementById("vehicle-success");
    errorMsg.textContent = "";
    successMsg.textContent = "";

    const vehicleData = {
        vehicle_number: document.getElementById("v-plate").value.trim(),
        licence_number: document.getElementById("v-license").value.trim(),
        vehicle_class: document.getElementById("v-class").value.trim(),
        fuel_type: document.getElementById("v-fuel").value.trim(),
        owner_name: document.getElementById("v-owner").value.trim(),
        owner_address: document.getElementById("v-address").value.trim(),
        owner_nic: document.getElementById("v-nic").value.trim(),
        district: document.getElementById("v-district").value.trim(),
        licence_valid_from: document.getElementById("v-valid-from").value,
        licence_expiry_date: document.getElementById("v-expiry").value
    };

    try {
        const response = await fetchWithAuth(CREATE_VEHICLE_URL, {
            method: "POST",
            body: JSON.stringify(vehicleData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || "Failed to register vehicle");

        successMsg.textContent = `Vehicle ${data.vehicle_number} registered successfully!`;
        showToast("Registration Success", `Vehicle ${data.vehicle_number} added to system.`, "success");
        e.target.reset();
    } catch (error) {
        errorMsg.textContent = error.message;
        showToast("Registration Failed", error.message, "error");
    }
}

async function handleRenewLicense(e) {
    e.preventDefault();
    const plate = document.getElementById("renew-plate").value.trim();
    const newExpiry = document.getElementById("renew-expiry").value;
    const errorMsg = document.getElementById("renew-error");
    const successMsg = document.getElementById("renew-success");

    errorMsg.textContent = "";
    successMsg.textContent = "";

    if (!plate || !newExpiry) {
        errorMsg.textContent = "Please fill in all fields.";
        return;
    }

    try {
        const response = await fetchWithAuth(RENEW_LICENSE_URL(plate), {
            method: "PUT",
            body: JSON.stringify({ new_expiry_date: newExpiry })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || "Failed to renew license");

        successMsg.textContent = `License for ${data.vehicle_number} renewed until ${data.licence_expiry_date}!`;
        showToast("Renewed", `License for ${data.vehicle_number} extended.`, "success");
        e.target.reset();
    } catch (error) {
        errorMsg.textContent = error.message;
        showToast("Renew Failed", error.message, "error");
    }
}

async function loadAllUsers() {
    const tableBody = document.getElementById("users-table-body");
    tableBody.innerHTML = "<tr><td colspan='3'>Loading...</td></tr>";

    try {
        const response = await fetchWithAuth(LIST_USERS_URL);
        const users = await response.json();
        tableBody.innerHTML = "";

        if (users.length === 0) {
            tableBody.innerHTML = "<tr><td colspan='3'>No users found.</td></tr>";
            return;
        }

        users.forEach(user => {
            const row = document.createElement("tr");
            row.innerHTML = `<td>${user.nic}</td><td>${user.role}</td>`;
            tableBody.appendChild(row);
        });
    } catch (error) {
        tableBody.innerHTML = `<tr><td colspan='3'>Error: ${error.message}</td></tr>`;
    }
}

// === POLICE DASHBOARD LOGIC ===

function renderPoliceDashboard(user, contentDiv) {
    contentDiv.className = 'police-dash';
    contentDiv.innerHTML = `
        <div style="width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; min-height: 60vh;">
            
            <div style="text-align: center; width: 100%; margin-bottom: 20px;">
                <h2 style="margin: 0; color: var(--primary-color); font-size: 1.8em;">Traffic Control Unit</h2>
                <p style="margin: 5px 0 0; color: #666; font-size: 0.9em;">Welcome, ${user.nic}</p>
            </div>

            <!-- Dashboard Grid Container -->
            <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; justify-content: center; width: 100%; max-width: 1100px;">
                
                <!-- LEFT COLUMN: Search, Scan & Vehicle Info -->
                <div style="flex: 1 1 350px; display: flex; flex-direction: column; gap: 15px;">
                    
                    <!-- Search & Scan Bar -->
                    <div style="background: white; padding: 20px; border-radius: 15px; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
                        <h3 style="margin: 0 0 10px 0; font-size: 1.05em; color: var(--text-color); font-weight: 600;">Search or Scan Plate</h3>
                        <div style="display: flex; gap: 8px; align-items: center;">
                            <input type="text" id="manual-plate-input" placeholder="e.g. KMS-6479" style="flex: 1; padding: 12px 15px; border: 2px solid #e9ecef; border-radius: 12px; font-family: inherit; font-weight: 600; text-transform: uppercase; font-size: 1.05em; outline: none; transition: border-color 0.3s; width: 100%;">
                            
                            <label for="plate-image-input" style="background: #f8f9fa; color: #495057; border: 2px solid #e9ecef; border-radius: 12px; padding: 0 18px; display: flex; align-items: center; justify-content: center; cursor: pointer; height: 48px; font-weight: 600; transition: all 0.2s; font-size: 0.95em;" title="Scan Plate" onmouseover="this.style.background='#e9ecef'" onmouseout="this.style.background='#f8f9fa'">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;">
                                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                                    <circle cx="12" cy="13" r="4"></circle>
                                </svg>
                                Scan
                            </label>
                            <input type="file" id="plate-image-input" accept="image/*" capture="environment" style="display: none;">

                            <button id="manual-search-btn" style="padding: 0 20px; border-radius: 12px; font-size: 1em; height: 48px;">Search</button>
                        </div>
                        <div id="manual-search-error" style="color: var(--error); font-size: 0.85em; margin-top: 6px; font-weight: 500;"></div>
                    </div>
                    
                    <!-- Scan Status Message -->
                    <div id="scan-result" class="scan-result-box" style="display: none; margin-bottom: 0;"></div>

                    <!-- Vehicle Info (Hidden initially) -->
                    <div id="scan-result-summary" style="background: white; border-radius: 15px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); padding: 20px; display: none;"></div>
                    
                </div>

                <!-- RIGHT COLUMN: Scan History (Hidden initially) -->
                <div id="scan-history-column" style="flex: 1 1 400px; display: none; flex-direction: column; gap: 15px;">
                    <div id="scan-history-container" style="width: 100%;"></div>
                </div>

            </div>
        </div>
    `;

    // Manual Search Listeners
    const manualInput = document.getElementById("manual-plate-input");
    const manualBtn = document.getElementById("manual-search-btn");
    
    manualBtn.onclick = handleManualPlateSearch;
    manualInput.onkeypress = (e) => {
        if (e.key === "Enter") handleManualPlateSearch();
    };

    const fileInput = document.getElementById("plate-image-input");
    if (fileInput) {
        fileInput.addEventListener("change", () => {
            if (fileInput.files.length > 0) {
                document.getElementById("scan-result").style.display = "block";
                handlePlateScan();
            }
        });
    }
}

async function handleManualPlateSearch() {
    const input = document.getElementById("manual-plate-input");
    const errorDiv = document.getElementById("manual-search-error");
    const plate = input.value.trim().toUpperCase();
    
    if (!plate) {
        errorDiv.textContent = "Please enter a plate number.";
        return;
    }
    errorDiv.textContent = "";

    const resultBox = document.getElementById("scan-result");
    const summaryBox = document.getElementById("scan-result-summary");

    resultBox.style.display = "block";
    resultBox.textContent = "Searching Registry...";
    resultBox.className = "scan-result-box loading";
    summaryBox.innerHTML = "";

    try {
        const response = await fetchWithAuth(GET_VEHICLE_BY_PLATE_URL(plate));
        const vehicleData = await response.json();

        if (!response.ok) throw new Error(vehicleData.detail || "Vehicle not found in registry.");

        resultBox.textContent = plate;
        resultBox.className = "scan-result-box";
        summaryBox.style.display = "block";
        displayVehicleSummary(vehicleData);
    } catch (error) {
        resultBox.textContent = plate;
        resultBox.className = "scan-result-box error";
        summaryBox.innerHTML = `<p style="color: var(--error); text-align: center; font-weight: 500;">${error.message}</p>`;
    }
}

async function handlePlateScan() {
    const fileInput = document.getElementById("plate-image-input");
    const resultBox = document.getElementById("scan-result");
    const summaryBox = document.getElementById("scan-result-summary");
    const file = fileInput?.files[0];

    if (!file) {
        resultBox.textContent = "Please select an image file first.";
        resultBox.className = "scan-result-box error";
        return;
    }

    resultBox.textContent = "Scanning... (Step 1/2)";
    resultBox.className = "scan-result-box loading";
    summaryBox.innerHTML = "";

    try {
        const anprFormData = new FormData();
        anprFormData.append("file", file);
        const anprResponse = await fetchWithAuthFile(RECOGNIZE_PLATE_URL, { method: "POST", body: anprFormData });
        const anprData = await anprResponse.json();

        if (!anprResponse.ok) throw new Error(anprData.detail || "Failed to scan plate.");
        if (!anprData.plates || anprData.plates.length === 0) throw new Error("No plate detected in the image.");

        const detectedPlate = anprData.plates[0];
        resultBox.textContent = detectedPlate;
        resultBox.className = "scan-result-box";
        resultBox.textContent += " ... (Fetching details, Step 2/2)";

        const registryResponse = await fetchWithAuth(GET_VEHICLE_BY_PLATE_URL(detectedPlate));
        const vehicleData = await registryResponse.json();

        if (!registryResponse.ok) throw new Error(vehicleData.detail || "Could not get vehicle details.");

        resultBox.textContent = detectedPlate;
        summaryBox.style.display = "block";
        displayVehicleSummary(vehicleData);
    } catch (error) {
        console.error("Error in scan process:", error);
        resultBox.textContent = `Error: ${error.message}`;
        resultBox.className = "scan-result-box error";
        showToast("Scan Error", error.message, "error", 3000);
    }
}

function displayVehicleSummary(vehicle) {
    const summaryBox = document.getElementById("scan-result-summary");
    const historyCol = document.getElementById("scan-history-column");
    
    summaryBox.style.display = "block"; // Make sure it's visible
    historyCol.style.display = "flex"; // Show right column

    summaryBox.innerHTML = `
        <h3 style="margin: 0 0 10px 0; font-size: 1.2em; color: #333; display: flex; justify-content: space-between; align-items: center;">
            Vehicle Info
            <span class="status-label status-${vehicle.status}" style="font-size: 0.7em;">${vehicle.status}</span>
        </h3>
        
        <div style="font-size: 0.95em; color: #444; background: #f8f9fa; padding: 12px; border-radius: 10px; margin-bottom: 15px;">
            <p style="margin: 4px 0;"><strong>Plate:</strong> <span style="color: var(--primary-color); font-weight: bold;">${vehicle.vehicle_number}</span></p>
            <p style="margin: 4px 0;"><strong>Owner:</strong> ${vehicle.owner_name}</p>
            <p style="margin: 4px 0;"><strong>Class:</strong> ${vehicle.vehicle_class}</p>
        </div>
        
        <button id="view-more-btn" style="width: 100%; padding: 10px; background: #28a745; color: white; border: none; border-radius: 8px; font-size: 0.95em; font-weight: 600; cursor: pointer; margin-bottom: 5px;">View Full Details</button>
    `;

    document.getElementById("view-more-btn").onclick = () => showVehicleDetails(vehicle);
    renderScanHistoryUI(vehicle.vehicle_number);

}

function showVehicleDetails(vehicle) {
    const modalContainer = document.getElementById("modal-container");
    const modalBody = document.getElementById("modal-body");

    modalBody.innerHTML = `
        <div class="detail-row"><span class="detail-label">Vehicle No</span><span class="detail-value">${vehicle.vehicle_number}</span></div>
        <div class="detail-row"><span class="detail-label">License No</span><span class="detail-value">${vehicle.licence_number}</span></div>
        <div class="detail-row"><span class="detail-label">Class</span><span class="detail-value">${vehicle.vehicle_class}</span></div>
        <div class="detail-row"><span class="detail-label">Fuel Type</span><span class="detail-value">${vehicle.fuel_type}</span></div>
        <div class="detail-row"><span class="detail-label">Owner</span><span class="detail-value">${vehicle.owner_name}</span></div>
        <div class="detail-row"><span class="detail-label">Address</span><span class="detail-value">${vehicle.owner_address}</span></div>
        <div class="detail-row"><span class="detail-label">NIC</span><span class="detail-value">${vehicle.owner_nic}</span></div>
        <div class="detail-row"><span class="detail-label">District</span><span class="detail-value">${vehicle.district}</span></div>
        <div class="detail-row"><span class="detail-label">Valid From</span><span class="detail-value">${vehicle.licence_valid_from}</span></div>
        <div class="detail-row"><span class="detail-label">Valid Until</span><span class="detail-value">${vehicle.licence_expiry_date}</span></div>
    `;

    modalContainer.classList.remove("modal-hidden");

    // Close button event listener
    const closeBtn = document.getElementById("modal-close-btn");
    if (closeBtn) {
        closeBtn.onclick = () => {
            modalContainer.classList.add("modal-hidden");
        };
    }

    // Click outside to close
    modalContainer.onclick = (e) => {
        if (e.target === modalContainer) {
            modalContainer.classList.add("modal-hidden");
        }
    };
}

// === POLICE SCAN HISTORY UI (MOCK FOR APPROVAL) ===

function renderScanHistoryUI(plate) {
    const container = document.getElementById("scan-history-container");
    if (!container) return;

    container.innerHTML = `
        <div style="background: #f8f9fa; border-radius: 12px; padding: 15px; border: 1px solid #e9ecef; box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);">
            <h4 style="margin: 0 0 15px 0; color: var(--primary-color); display: flex; justify-content: space-between; align-items: center; font-size: 1.05em;">
                Scan Logs & History
                <span style="font-size: 0.75em; background: var(--primary-color); color: white; padding: 4px 10px; border-radius: 12px;" id="log-count-badge">0</span>
            </h4>
            
            <div id="scan-logs-list" style="max-height: 280px; overflow-y: auto; margin-bottom: 15px; display: flex; flex-direction: column; gap: 12px; padding-right: 5px;">
                <p style="text-align: center; color: #666; font-style: italic; font-size: 0.9em; margin: 15px 0;">Loading history...</p>
            </div>

            <div style="border-top: 2px dashed #ddd; padding-top: 15px; margin-top: 10px;">
                <h5 style="margin: 0 0 12px 0; color: #444; font-size: 0.95em;">Add New Log Entry</h5>
                <form id="scan-log-form">
                    
                    <div style="margin-bottom: 12px;">
                        <label style="display: block; font-size: 0.85em; font-weight: 600; color: #555; margin-bottom: 6px;">Location</label>
                        <div style="display: flex; gap: 8px;">
                            <input type="text" id="log-location" placeholder="Enter or fetch location" style="flex: 1; padding: 10px 12px; border: 1px solid #ccc; border-radius: 8px; font-size: 0.9em; outline: none; transition: border-color 0.2s;">
                            <button type="button" id="fetch-location-btn" style="padding: 0 15px; border-radius: 8px; background: #e2e8f0; color: #333; font-size: 1.2em; display: flex; align-items: center; justify-content: center; border: 1px solid #ccc; cursor: pointer; transition: background 0.2s;" title="Get Current Location">📍</button>
                        </div>
                    </div>

                    <div style="margin-bottom: 12px;">
                        <label style="display: block; font-size: 0.85em; font-weight: 600; color: #555; margin-bottom: 6px;">Complaint Type</label>
                        <select id="log-complaint-type" style="width: 100%; padding: 10px 12px; border: 1px solid #ccc; border-radius: 8px; font-size: 0.9em; background: white; outline: none;">
                            <option value="None">None (Routine Check)</option>
                            <option value="Speeding">Speeding</option>
                            <option value="No License">No License</option>
                            <option value="Invalid License">Invalid License</option>
                            <option value="Suspicious Activity">Suspicious Activity</option>
                            <option value="Others">Others</option>
                        </select>
                    </div>

                    <div id="log-notes-container" style="display: none; margin-bottom: 15px;">
                        <label style="display: block; font-size: 0.85em; font-weight: 600; color: #555; margin-bottom: 6px;">Additional Notes</label>
                        <textarea id="log-notes" placeholder="Enter manual notes here..." style="width: 100%; padding: 10px 12px; border: 1px solid #ccc; border-radius: 8px; font-size: 0.9em; min-height: 80px; font-family: inherit; resize: vertical; outline: none;"></textarea>
                    </div>

                    <button type="submit" style="width: 100%; padding: 12px; border-radius: 8px; background: var(--primary-color); color: white; font-weight: 600; font-size: 0.95em; border: none; cursor: pointer; transition: opacity 0.2s;">Submit Log</button>
                </form>
            </div>
        </div>
    `;

    // Input focus styling
    const inputs = container.querySelectorAll("input, select, textarea");
    inputs.forEach(input => {
        input.addEventListener("focus", () => input.style.borderColor = "var(--primary-color)");
        input.addEventListener("blur", () => input.style.borderColor = "#ccc");
    });

    const complaintSelect = document.getElementById("log-complaint-type");
    const notesContainer = document.getElementById("log-notes-container");
    
    complaintSelect.addEventListener("change", (e) => {
        if (e.target.value === "Others" || e.target.value !== "None") {
            notesContainer.style.display = "block";
            // Add a small slide-down animation effect
            notesContainer.style.opacity = "0";
            setTimeout(() => {
                notesContainer.style.transition = "opacity 0.3s ease-in-out";
                notesContainer.style.opacity = "1";
            }, 10);
        } else {
            notesContainer.style.display = "none";
        }
    });

    document.getElementById("fetch-location-btn").onclick = () => {
        const locInput = document.getElementById("log-location");
        const btn = document.getElementById("fetch-location-btn");
        locInput.placeholder = "Fetching location...";
        btn.style.background = "#cbd5e1";
        
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    locInput.value = `${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}`;
                    btn.style.background = "#e2e8f0";
                    showToast("Location Updated", "Coordinates fetched successfully.", "success", 2000);
                },
                (error) => {
                    locInput.placeholder = "Could not fetch location";
                    btn.style.background = "#e2e8f0";
                    showToast("Location Error", "Please ensure location permissions are enabled in your browser.", "warning", 4000);
                }
            );
        } else {
            locInput.placeholder = "Geolocation not supported";
            btn.style.background = "#e2e8f0";
        }
    };

    document.getElementById("scan-log-form").onsubmit = (e) => handleScanLogSubmit(e, plate);

    // Render data
    loadScanHistory(plate);
}

async function loadScanHistory(plate) {
    const list = document.getElementById("scan-logs-list");
    const badge = document.getElementById("log-count-badge");
    
    list.innerHTML = `<p style="text-align: center; color: #666; font-style: italic; font-size: 0.9em; margin: 15px 0;">Loading history...</p>`;
    
    try {
        const response = await fetchWithAuth(SCAN_LOGS_URL(plate));
        if (!response.ok) throw new Error("Failed to fetch logs");
        
        const logs = await response.json();
        badge.textContent = logs.length;

        if (logs.length === 0) {
            list.innerHTML = `<p style="text-align: center; color: #888; font-size: 0.9em; margin: 15px 0;">No previous scans recorded.</p>`;
            return;
        }

        list.innerHTML = logs.map(log => {
            // Format datetime if needed (backend returns ISO string)
            const dateStr = new Date(log.created_at).toLocaleString();
            return `
            <div style="background: white; border: 1px solid #e2e8f0; border-left: 5px solid ${log.complaint_type === 'None' ? '#10b981' : '#ef4444'}; border-radius: 10px; padding: 12px; font-size: 0.9em; box-shadow: 0 1px 3px rgba(0,0,0,0.05); transition: transform 0.2s ease;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <div style="background: #f1f5f9; padding: 4px; border-radius: 50%; display: flex; align-items: center; justify-content: center; width: 24px; height: 24px;">
                            👮
                        </div>
                        <strong style="color: #1e293b; font-size: 1.05em;">${log.police_nic}</strong>
                    </div>
                    <span style="color: #64748b; font-size: 0.8em; font-weight: 500;">${dateStr}</span>
                </div>
                
                ${log.location ? `<div style="color: #475569; font-size: 0.85em; margin-bottom: 6px; display: flex; align-items: center; gap: 4px;">📍 ${log.location}</div>` : ''}
                
                <div style="margin-top: 6px;">
                    <span style="background: ${log.complaint_type === 'None' ? '#dcfce7' : '#fee2e2'}; color: ${log.complaint_type === 'None' ? '#166534' : '#991b1b'}; padding: 3px 8px; border-radius: 12px; font-size: 0.8em; font-weight: 600; display: inline-block;">${log.complaint_type}</span>
                </div>
                
                ${log.notes ? `<div style="margin-top: 10px; color: #334155; background: #f8fafc; padding: 10px; border-radius: 6px; font-style: italic; border-left: 2px solid #cbd5e1; font-size: 0.9em; line-height: 1.4;">"${log.notes}"</div>` : ''}
            </div>
            `;
        }).join('');
    } catch (error) {
        console.error("Error loading history:", error);
        list.innerHTML = `<p style="text-align: center; color: var(--error); font-size: 0.9em; margin: 15px 0;">Error loading history.</p>`;
    }
}

async function handleScanLogSubmit(e, plate) {
    e.preventDefault();
    const btn = e.target.querySelector("button[type='submit']");
    const originalText = btn.textContent;
    btn.textContent = "Submitting...";
    btn.disabled = true;

    const type = document.getElementById("log-complaint-type").value;
    const notes = document.getElementById("log-notes").value;
    const location = document.getElementById("log-location").value;
    
    try {
        const response = await fetchWithAuth(SCAN_LOGS_URL(plate), {
            method: "POST",
            body: JSON.stringify({
                complaint_type: type,
                notes: notes,
                location: location
            })
        });

        if (!response.ok) throw new Error("Failed to submit log");
        
        showToast("Success", "Log entry added successfully.", "success", 3000);
        
        // Reset form and reload list
        document.getElementById("scan-log-form").reset();
        document.getElementById("log-notes-container").style.display = "none";
        loadScanHistory(plate);

    } catch (error) {
        showToast("Submission Error", error.message, "error", 4000);
    } finally {
        btn.textContent = originalText;
        btn.disabled = false;
    }
}


// === PUBLIC DASHBOARD LOGIC ===

function renderPublicDashboard(user, contentDiv) {
    contentDiv.className = 'public-dash';
    contentDiv.innerHTML = `
        <div class="card welcome-card">
            <h2>My Vehicles</h2>
            <p>Welcome, <strong>${user.nic}</strong></p>
            
            <div style="margin-top: 20px; text-align: left; background: #f0f7ff; padding: 15px; border-radius: 12px; border-left: 5px solid #007bff;">
                <h4 style="margin: 0 0 5px 0; color: #0056b3;">Automatic Vehicle Fetching</h4>
                <p style="margin: 0; font-size: 0.85em; color: #666;">Vehicles registered under your NIC (<strong>${user.nic}</strong>) are automatically listed below.</p>
            </div>

            <div id="my-vehicles-list" style="margin-top: 30px; display: flex; flex-direction: column; gap: 15px;">
                <!-- Vehicles will appear here -->
                <p style="color: #666; font-style: italic;">Loading your vehicles...</p>
            </div>
            
            <div style="margin-top: 40px; border-top: 1px solid #eee; padding-top: 20px; text-align: left;">
                <label for="license-input" style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 0.9em; color: var(--primary-color);">Link Another Vehicle</label>
                <p style="font-size: 0.8em; color: #777; margin-bottom: 12px;">If you have a vehicle not listed above, add it using the Revenue License No.</p>
                <div style="display: flex; gap: 10px;">
                    <input type="text" id="license-input" placeholder="Enter Revenue License No" style="flex: 1; padding: 12px; border: 1px solid #ddd; border-radius: 10px; background: #fff; box-shadow: inset 0 1px 3px rgba(0,0,0,0.05);">
                    <button id="add-vehicle-btn" style="padding: 12px 25px; border-radius: 10px; background: var(--primary-color);">Add</button>
                </div>
                <p id="add-error" style="color: var(--error); font-size: 0.8em; margin-top: 8px; font-weight: 500;"></p>
            </div>
        </div>
    `;

    document.getElementById("add-vehicle-btn").onclick = handleAddVehicle;
    loadMyVehicles(); // Auto-load owned vehicles
}

async function loadMyVehicles() {
    const vehiclesList = document.getElementById("my-vehicles-list");
    
    try {
        // Fetch vehicles owned by NIC
        const response = await fetchWithAuth(MY_VEHICLES_URL);
        const ownedVehicles = await response.json();
        
        // Fetch manually saved vehicles
        const savedResponse = await fetchWithAuth(GET_SAVED_VEHICLES_URL);
        const savedVehicles = await savedResponse.json();
        
        // Combine them (avoid duplicates)
        const allVehicles = [...ownedVehicles];
        savedVehicles.forEach(sv => {
            if (!allVehicles.find(v => v.vehicle_number === sv.vehicle_number)) {
                allVehicles.push(sv);
            }
        });

        vehiclesList.innerHTML = "";

        if (allVehicles.length === 0) {
            vehiclesList.innerHTML = '<p style="color: #666; font-style: italic;">No vehicles found for your NIC.</p>';
            return;
        }

        allVehicles.forEach(vehicle => {
            addVehicleCardToDOM(vehicle);
        });

        checkNotifications(allVehicles);

    } catch (error) {
        console.error("Error loading vehicles:", error);
        vehiclesList.innerHTML = '<p style="color: red;">Failed to load vehicles.</p>';
    }
}


async function handleAddVehicle() {
    const licenseInput = document.getElementById("license-input");
    const errorMsg = document.getElementById("add-error");
    const vehiclesList = document.getElementById("my-vehicles-list");
    const licenseNo = licenseInput.value.trim();

    if (!licenseNo) {
        errorMsg.textContent = "Please enter a license number.";
        return;
    }

    errorMsg.textContent = "Searching...";

    try {
        const response = await fetchWithAuth(GET_VEHICLE_BY_LICENSE_URL(licenseNo));
        const vehicle = await response.json();

        if (!response.ok) throw new Error(vehicle.detail || "Vehicle not found.");

        // Clear error and input
        errorMsg.textContent = "";
        licenseInput.value = "";

        // --- AUTO SAVE TO DB FIRST ---
        const saveResponse = await fetchWithAuth(SAVE_VEHICLE_URL(vehicle.vehicle_number), { method: "POST" });

        if (saveResponse.status === 409) {
            showToast("Duplicate Vehicle", `Vehicle ${vehicle.vehicle_number} is already in your dashboard.`, "error", 4000);
            return;
        }

        if (!saveResponse.ok) {
            // Try to parse error detail from backend if available
            let detail = "Failed to save vehicle.";
            try {
                const errData = await saveResponse.json();
                if (errData.detail) detail = errData.detail;
            } catch (e) { }
            throw new Error(detail);
        }

        // Only add to DOM if save was successful
        addVehicleCardToDOM(vehicle);

        // Refresh notifications
        const currentVehicles = await (await fetchWithAuth(GET_SAVED_VEHICLES_URL)).json();
        checkNotifications(currentVehicles);

    } catch (error) {
        let msg = error.message;
        if (msg.includes("Failed to fetch")) {
            msg = "Network Error: Could not connect to server.";
        }
        showToast("Error", msg, "error", 4000);
    }
}

// === GLOBAL EVENT LISTENERS ===

const loginForm = document.getElementById("login-form");
if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
    // Also initialize role selection if we are on this page
    initRoleSelection();
}

// === NOTIFICATION & SAVED VEHICLES HELPERS ===

async function loadSavedVehicles() {
    const vehiclesList = document.getElementById("my-vehicles-list");
    vehiclesList.innerHTML = '<p style="color: #666; font-style: italic;">Loading saved vehicles...</p>';

    try {
        const response = await fetchWithAuth(GET_SAVED_VEHICLES_URL);
        const vehicles = await response.json();

        vehiclesList.innerHTML = "";

        if (vehicles.length === 0) {
            vehiclesList.innerHTML = '<p style="color: #666; font-style: italic;">No vehicles added yet.</p>';
            return;
        }

        vehicles.forEach(vehicle => {
            addVehicleCardToDOM(vehicle);
        });

        checkNotifications(vehicles);

    } catch (error) {
        console.error("Error loading saved vehicles:", error);
        vehiclesList.innerHTML = '<p style="color: red;">Failed to load vehicles.</p>';
    }
}

function addVehicleCardToDOM(vehicle) {
    const vehiclesList = document.getElementById("my-vehicles-list");

    // Calculate Days
    const today = new Date();
    const expiryDate = new Date(vehicle.licence_expiry_date);
    const timeDiff = expiryDate - today;
    const daysToRenew = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    let statusColor = "#28a745"; // Green
    let statusText = `${daysToRenew} days`;

    if (daysToRenew < 0) {
        statusColor = "#dc3545"; // Red
        statusText = `Expired ${Math.abs(daysToRenew)} days ago`;
    } else if (daysToRenew <= 30) {
        statusColor = "#ffc107"; // Yellow
        statusText = `${daysToRenew} days (Renew Soon)`;
    }

    const card = document.createElement("div");
    card.style.background = "#fff";
    card.style.border = "1px solid #eee";
    card.style.borderRadius = "12px";
    card.style.padding = "15px";
    card.style.boxShadow = "0 2px 5px rgba(0,0,0,0.05)";
    card.style.textAlign = "left";
    card.style.position = "relative";

    card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 10px;">
            <div>
                <h3 style="margin: 0; color: var(--primary-color);">${vehicle.vehicle_number}</h3>
                <p style="margin: 0; font-size: 0.9em; color: #666;">${vehicle.vehicle_class}</p>
            </div>
            <span style="background: ${statusColor}; color: ${daysToRenew <= 30 && daysToRenew >= 0 ? '#000' : '#fff'}; padding: 4px 8px; border-radius: 4px; font-size: 0.8em; font-weight: 600;">
                ${statusText}
            </span>
        </div>
        <div style="font-size: 0.9em; color: #444;">
            <p style="margin: 5px 0;"><strong>License No:</strong> ${vehicle.licence_number}</p>
            <p style="margin: 5px 0;"><strong>Expiry:</strong> ${vehicle.licence_expiry_date}</p>
            <p style="margin: 5px 0;"><strong>Owner:</strong> ${vehicle.owner_name}</p>
        </div>
        <div style="display: flex; gap: 10px; margin-top: 10px;">
             <button class="view-details-btn" style="flex: 1; padding: 8px; background: #f8f9fa; border: 1px solid #ddd; color: #333; border-radius: 6px; cursor: pointer;">Details</button>
             <button class="remove-btn" style="padding: 8px 12px; background: #fee; border: 1px solid #fcc; color: #d00; border-radius: 6px; cursor: pointer;">Remove</button>
        </div>
    `;

    card.querySelector(".view-details-btn").onclick = () => showVehicleDetails(vehicle);
    card.querySelector(".remove-btn").onclick = () => handleRemoveVehicle(vehicle, card);

    // Clear "No vehicles" msg if present
    if (vehiclesList.innerHTML.includes("No vehicles")) {
        vehiclesList.innerHTML = "";
    }

    vehiclesList.prepend(card);
}

async function handleRemoveVehicle(vehicle, cardElement) {
    // Replace window.confirm with Custom Modal
    showConfirmationModal(
        "Remove Vehicle?",
        `Are you sure you want to remove ${vehicle.vehicle_number} from your list?`,
        async () => {
            try {
                const response = await fetchWithAuth(SAVE_VEHICLE_URL(vehicle.vehicle_number), { method: "DELETE" });
                if (!response.ok) throw new Error("Failed to remove vehicle");

                cardElement.remove();
                showToast("Vehicle Removed", `Unlinked ${vehicle.vehicle_number} successfully.`, "success", 3000);

                // Refresh notifications
                const remaining = await (await fetchWithAuth(GET_SAVED_VEHICLES_URL)).json();
                checkNotifications(remaining);

                const vehiclesList = document.getElementById("my-vehicles-list");
                if (vehiclesList.children.length === 0) {
                    vehiclesList.innerHTML = '<p style="color: #666; font-style: italic;">No vehicles added yet.</p>';
                }

            } catch (error) {
                showToast("Error", error.message, "error");
            }
        }
    );
}

function checkNotifications(vehicles) {
    const today = new Date();
    let expiringVehicles = []; // Store all expiring vehicles
    let worstCaseVehicle = null;
    let worstCaseDays = 9999;

    vehicles.forEach(vehicle => {
        const expiryDate = new Date(vehicle.licence_expiry_date);
        const timeDiff = expiryDate - today;
        const daysToRenew = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

        if (daysToRenew <= 10) {
            expiringVehicles.push({ ...vehicle, daysToRenew }); // Add to list
            if (daysToRenew < worstCaseDays) {
                worstCaseDays = daysToRenew;
                worstCaseVehicle = vehicle;
            }
        }
    });

    // Mock System Notifications
    const systemNotifications = [
        { title: "New DMT Guide 2024", text: "Read the updated vehicle registration guidelines.", type: "info" },
        { title: "System Maintenance", text: "Scheduled for Dec 25th, 10 PM - 12 AM.", type: "info" }
    ];

    const totalCount = expiringVehicles.length + systemNotifications.length;

    // Update Badge & Button
    const badge = document.getElementById("notification-badge");
    const btn = document.getElementById("notification-btn");

    if (badge) {
        if (totalCount > 0) {
            badge.textContent = totalCount;
            badge.style.display = "block";
        } else {
            badge.style.display = "none";
        }
    }

    if (btn) {
        // Toggle Dropdown on click
        btn.onclick = (e) => {
            e.stopPropagation();
            if (totalCount > 0) {
                toggleNotificationDropdown(expiringVehicles, systemNotifications);
            } else {
                showToast("No Notifications", "You are all caught up!", "info", 2000);
            }
        };
    }

    // Auto Show Toast for WORST case immediately on load
    if (worstCaseVehicle) {
        setTimeout(() => {
            let messageTitle = "Expiring Soon!";
            let messageBody = `Vehicle <strong>${worstCaseVehicle.vehicle_number}</strong> expires in <strong>${worstCaseDays} days</strong>.`;
            let type = "warning";

            if (worstCaseDays < 0) {
                messageTitle = "Expired!";
                messageBody = `Vehicle <strong>${worstCaseVehicle.vehicle_number}</strong> is expired!`;
                type = "error";
            } else if (worstCaseDays <= 1) {
                messageTitle = "Urgent!";
                messageBody = `Vehicle <strong>${worstCaseVehicle.vehicle_number}</strong> expires tomorrow!`;
                type = "error";
            }

            showToast(messageTitle, messageBody, type, 5000);
        }, 800);
    }
}

function toggleNotificationDropdown(expiringVehicles, systemNotifications) {
    let dropdown = document.getElementById("notification-dropdown");

    // If exists, just toggle visibility
    if (dropdown) {
        dropdown.classList.toggle("show");
        return;
    }

    // Create Dropdown if it doesn't exist
    dropdown = document.createElement("div");
    dropdown.id = "notification-dropdown";
    dropdown.className = "notification-dropdown";

    let listHtml = "";

    // Render System Notifications first
    systemNotifications.forEach(item => {
        listHtml += `
            <div class="notif-item info">
                <strong>${item.title}</strong>
                <span>${item.text}</span>
            </div>
        `;
    });

    // Render Expiring Vehicles
    expiringVehicles.forEach(item => {
        let text = item.daysToRenew < 0 ? `Expired ${Math.abs(item.daysToRenew)} days ago!` : `Expires in ${item.daysToRenew} days`;
        let colorClass = item.daysToRenew < 0 ? "expired" : "warning";
        listHtml += `
            <div class="notif-item ${colorClass}">
                <strong>${item.vehicle_number}</strong>
                <span>${text}</span>
            </div>
        `;
    });

    dropdown.innerHTML = `
        <div class="notif-header">
            <span>Notifications</span>
            <span style="font-size:0.8em; color:#888; cursor:pointer;" onclick="this.parentElement.parentElement.classList.remove('show')">Close</span>
        </div>
        <div class="notif-body">${listHtml}</div>
    `;

    // Append to Header Controls (ensure relative positioning in CSS)
    document.querySelector(".header-controls").appendChild(dropdown);

    // Show immediately
    setTimeout(() => dropdown.classList.add("show"), 10);

    // Global click listener to close
    document.addEventListener("click", (e) => {
        if (!dropdown.contains(e.target) && e.target.id !== "notification-btn") {
            dropdown.classList.remove("show");
        }
    });
}
