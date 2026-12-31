/* ==========================================================================
   GazaP2Psells - Admin Desk Logic (Supabase Auth + RLS Protected)
   ========================================================================== */

const loginSection = document.getElementById("adminLoginSection");
const dashboardSection = document.getElementById("adminDashboardSection");
const adminLogoutBtn = document.getElementById("adminLogoutBtn");
const adminUserEmail = document.getElementById("adminUserEmail");
const loginForm = document.getElementById("adminLoginForm");
const loginError = document.getElementById("adminLoginError");

// Escape database values before putting them into HTML
const esc = (v) => String(v ?? "").replace(/[&<>"'`\\]/g, (c) => `&#${c.charCodeAt(0)};`);

// 1. Check Session on Load
async function initAdmin() {
    if (!window.supabaseClient) {
        loginError.textContent = "Supabase client not configured. Check supabase-config.js.";
        return;
    }

    const { data: { session } } = await window.supabaseClient.auth.getSession();
    handleAuthState(session);

    window.supabaseClient.auth.onAuthStateChange((_event, newSession) => {
        handleAuthState(newSession);
    });
}

function handleAuthState(session) {
    if (session && session.user) {
        loginSection.classList.add("hidden");
        dashboardSection.classList.remove("hidden");
        adminLogoutBtn.classList.remove("hidden");
        adminUserEmail.textContent = session.user.email;
        loadAllAdminData();
    } else {
        loginSection.classList.remove("hidden");
        dashboardSection.classList.add("hidden");
        adminLogoutBtn.classList.add("hidden");
        adminUserEmail.textContent = "";
    }
}

// 2. Login & Logout Handlers
loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.textContent = "";
    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    const btn = document.getElementById("adminLoginBtn");
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Signing in...';

    const { error } = await window.supabaseClient.auth.signInWithPassword({ email, password });
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-shield-halved"></i> Sign In to Desk';

    if (error) {
        loginError.textContent = error.message;
    }
});

adminLogoutBtn.addEventListener("click", async () => {
    await window.supabaseClient.auth.signOut();
});

document.getElementById("refreshAllBtn").addEventListener("click", loadAllAdminData);

async function loadAllAdminData() {
    await Promise.all([loadSettings(), loadRoutes(), loadOrders()]);
}

// 3. Exchange Settings Management
async function loadSettings() {
    const { data, error } = await window.supabaseClient
        .from("exchange_settings")
        .select("*")
        .eq("id", 1)
        .single();

    if (!error && data) {
        document.getElementById("setSellRate").value = data.sell_rate_kes;
        document.getElementById("setBuyRate").value = data.buy_rate_kes;
        document.getElementById("setMinUsdt").value = data.min_usdt;
        document.getElementById("setIsOnline").value = String(data.is_online);
        document.getElementById("setStatusText").value = data.status_text;
    }
}

document.getElementById("settingsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const feedback = document.getElementById("settingsFeedback");
    feedback.textContent = "Saving...";

    const payload = {
        sell_rate_kes: Number(document.getElementById("setSellRate").value),
        buy_rate_kes: Number(document.getElementById("setBuyRate").value),
        min_usdt: Number(document.getElementById("setMinUsdt").value),
        is_online: document.getElementById("setIsOnline").value === "true",
        status_text: document.getElementById("setStatusText").value.trim(),
        updated_at: new Date().toISOString()
    };

    const { error } = await window.supabaseClient
        .from("exchange_settings")
        .update(payload)
        .eq("id", 1);

    if (error) {
        feedback.style.color = "#f87171";
        feedback.textContent = "Error saving settings: " + error.message;
    } else {
        feedback.style.color = "var(--success-green)";
        feedback.textContent = "Live rates & status updated!";
        setTimeout(() => { feedback.textContent = ""; }, 3000);
    }
});

// 4. Exchange Routes (UIDs & Wallet Addresses) Management
async function loadRoutes() {
    const container = document.getElementById("routesListContainer");
    const { data, error } = await window.supabaseClient
        .from("exchange_routes")
        .select("*")
        .order("platform", { ascending: true });

    if (error) {
        container.innerHTML = `<p class="error-hint">${error.message}</p>`;
        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML = `<p style="color: var(--text-muted); font-size: 0.85rem;">No database routes added yet. Add your real UIDs & wallet addresses above to replace placeholders on Sell page.</p>`;
        return;
    }

    container.innerHTML = data.map((r) => `
        <div class="route-item">
            <div>
                <strong>${esc(r.platform)} &bull; ${esc(r.network)}</strong> (${esc(r.label)})<br>
                <code style="font-size: 0.8rem; color: var(--primary-blue);">${esc(r.address)}</code>
            </div>
            <div style="display: flex; gap: 6px;">
                <button type="button" class="btn-xs" onclick="toggleRoute('${r.id}', ${!r.is_active})">
                    ${r.is_active ? "Active" : "Paused"}
                </button>
                <button type="button" class="btn-xs reject" onclick="deleteRoute('${r.id}')">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        </div>
    `).join("");
}

document.getElementById("addRouteForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
        platform: document.getElementById("routePlatform").value.toUpperCase(),
        network: document.getElementById("routeNetwork").value.trim().toUpperCase().replace(/\s+/g, "_"),
        label: document.getElementById("routeLabel").value.trim(),
        address: document.getElementById("routeAddress").value.trim(),
        note: document.getElementById("routeNote").value.trim() || "Double-check the UID or Address before confirming withdrawal.",
        is_active: true
    };

    const { error } = await window.supabaseClient.from("exchange_routes").insert([payload]);
    if (error) {
        alert("Could not add route: " + error.message);
        return;
    }
    e.target.reset();
    loadRoutes();
});

window.toggleRoute = async (id, nextState) => {
    await window.supabaseClient.from("exchange_routes").update({ is_active: nextState }).eq("id", id);
    loadRoutes();
};

window.deleteRoute = async (id) => {
    if (!confirm("Delete this route?")) return;
    await window.supabaseClient.from("exchange_routes").delete().eq("id", id);
    loadRoutes();
};

// 5. Sell Orders Verification & Payout Queue
document.getElementById("orderStatusFilter").addEventListener("change", loadOrders);

async function loadOrders() {
    const tbody = document.getElementById("ordersTableBody");
    const filter = document.getElementById("orderStatusFilter").value;

    let query = window.supabaseClient
        .from("sell_orders")
        .select("*")
        .order("created_at", { ascending: false });

    if (filter !== "ALL") {
        query = query.eq("status", filter);
    }

    const { data, error } = await query;

    if (error) {
        tbody.innerHTML = `<tr><td colspan="6" class="error-hint">${error.message}</td></tr>`;
        return;
    }

    if (!data || data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="color: var(--text-muted);">No orders found for this filter.</td></tr>`;
        return;
    }

    tbody.innerHTML = data.map((o) => {
        const created = new Date(o.created_at).toLocaleString();
        const payoutTarget = o.payout_method === "MPESA"
            ? `M-Pesa: <strong>${esc(o.payout_phone)}</strong><br>${esc(o.payout_name)}`
            : `I&M Bank: <strong>${esc(o.im_account_number)}</strong><br>${esc(o.payout_name)}`;

        return `
            <tr>
                <td>
                    <strong>${esc(o.order_ref)}</strong><br>
                    <span style="color: var(--text-muted); font-size: 0.78rem;">${created}</span>
                </td>
                <td>
                    <strong>${esc(o.amount)} ${esc(o.coin)}</strong> (~${Number(o.usdt_equivalent).toFixed(2)} USDT)<br>
                    <span style="color: var(--text-muted); font-size: 0.8rem;">${esc(o.platform)} (${esc(o.network)})</span>
                </td>
                <td>
                    <strong style="color: var(--success-green);">${Number(o.kes_payout).toLocaleString()} KES</strong><br>
                    <span style="font-size: 0.8rem;">${payoutTarget}</span>
                </td>
                <td>
                    <div style="font-size: 0.78rem; color: var(--text-muted); max-width: 140px; word-break: break-all;">
                        ${o.tx_hash ? `TX: ${esc(o.tx_hash)}` : "No TXID"}
                    </div>
                    ${o.screenshot_path ? `<button type="button" class="btn-xs" style="margin-top: 4px;" data-path="${esc(o.screenshot_path)}" data-ref="${esc(o.order_ref)}" onclick="viewProof(this.dataset.path, this.dataset.ref)"><i class="fa-regular fa-image"></i> View Proof</button>` : ""}
                </td>
                <td><span class="status-pill status-${esc(o.status)}">${esc(o.status)}</span></td>
                <td>
                    <div class="action-btns">
                        <button type="button" class="btn-xs verify" onclick="updateOrderStatus('${o.id}', 'verified')">Verify</button>
                        <button type="button" class="btn-xs paid" onclick="updateOrderStatus('${o.id}', 'paid')">Mark Paid</button>
                        <button type="button" class="btn-xs reject" onclick="updateOrderStatus('${o.id}', 'rejected')">Reject</button>
                    </div>
                </td>
            </tr>
        `;
    }).join("");
}

window.updateOrderStatus = async (orderId, newStatus) => {
    const { error } = await window.supabaseClient
        .from("sell_orders")
        .update({ status: newStatus })
        .eq("id", orderId);

    if (error) {
        alert("Failed to update order: " + error.message);
        return;
    }
    loadOrders();
};

// Generate 5-minute private signed URL to view payment proof screenshot
window.viewProof = async (storagePath, orderRef) => {
    const { data, error } = await window.supabaseClient.storage
        .from("order-proofs")
        .createSignedUrl(storagePath, 300);

    if (error || !data?.signedUrl) {
        alert("Could not load proof image: " + (error?.message || "Unknown error"));
        return;
    }

    document.getElementById("proofModalTitle").textContent = `Proof for ${orderRef}`;
    document.getElementById("proofModalImg").src = data.signedUrl;
    document.getElementById("proofModal").classList.remove("hidden");
};

initAdmin();