/**
 * ==========================================
 * Admin Dashboard Controller
 * ==========================================
 */

document.addEventListener('DOMContentLoaded', () => {

    const el = {
        loginGate: document.getElementById('loginGate'),
        loginGateError: document.getElementById('loginGateError'),
        adminLoginForm: document.getElementById('adminLoginForm'),
        adminLoginBtn: document.getElementById('adminLoginBtn'),

        deniedGate: document.getElementById('deniedGate'),

        dashboardShell: document.getElementById('dashboardShell'),
        dashAdminEmail: document.getElementById('dashAdminEmail'),
        adminLogoutBtn: document.getElementById('adminLogoutBtn'),

        statTotalOrders: document.getElementById('statTotalOrders'),
        statPendingOrders: document.getElementById('statPendingOrders'),
        statCompletedOrders: document.getElementById('statCompletedOrders'),
        statCancelledOrders: document.getElementById('statCancelledOrders'),
        statTotalCustomers: document.getElementById('statTotalCustomers'),
        statTotalRevenue: document.getElementById('statTotalRevenue'),

        orderSearchInput: document.getElementById('orderSearchInput'),
        orderStatusFilter: document.getElementById('orderStatusFilter'),
        paymentStatusFilter: document.getElementById('paymentStatusFilter'),

        ordersTableBody: document.getElementById('ordersTableBody'),
        paginationInfo: document.getElementById('paginationInfo'),
        prevPageBtn: document.getElementById('prevPageBtn'),
        nextPageBtn: document.getElementById('nextPageBtn'),

        orderDetailBackdrop: document.getElementById('orderDetailBackdrop'),
        closeOrderDetailBtn: document.getElementById('closeOrderDetailBtn'),
        detailOrderStatus: document.getElementById('detailOrderStatus'),
        detailPaymentStatus: document.getElementById('detailPaymentStatus'),
        detailCustomerInfo: document.getElementById('detailCustomerInfo'),
        detailShippingAddress: document.getElementById('detailShippingAddress'),
        detailTimeline: document.getElementById('detailTimeline'),
        detailItemsBody: document.getElementById('detailItemsBody'),
        detailNotes: document.getElementById('detailNotes')
    };

    const state = {
        search: '',
        orderStatus: '',
        paymentStatus: '',
        page: 1,
        limit: 20,
        activeOrderId: null
    };

    let searchDebounceTimer = null;

    const formatCurrency = (amount) =>
        `$${Number(amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const formatDate = (isoString) => {
        if (!isoString) return '-';
        return new Date(isoString).toLocaleString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    const showOnly = (sectionEl) => {
        [el.loginGate, el.deniedGate, el.dashboardShell].forEach(section => {
            section.classList.toggle('hidden', section !== sectionEl);
        });
    };

    /**
     * ==========================================
     * Session / Role Gate
     * ==========================================
     */
    const resolveSession = async () => {

        try {

            const response = await AuthAPI.me();

            if (response.user.role !== 'admin') {
                showOnly(el.deniedGate);
                return;
            }

            el.dashAdminEmail.textContent = response.user.email;
            showOnly(el.dashboardShell);
            loadDashboard();

        } catch (error) {

            showOnly(el.loginGate);

        }

    };

    el.adminLoginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        el.loginGateError.style.display = 'none';

        const email = document.getElementById('adminEmail').value.trim();
        const password = document.getElementById('adminPassword').value;

        try {

            el.adminLoginBtn.disabled = true;
            el.adminLoginBtn.textContent = 'Logging in...';

            const response = await AuthAPI.login({ email, password, rememberMe: true });

            if (response.user.role !== 'admin') {
                showOnly(el.deniedGate);
                return;
            }

            el.dashAdminEmail.textContent = response.user.email;
            showOnly(el.dashboardShell);
            loadDashboard();

        } catch (error) {

            el.loginGateError.textContent = error.message || 'Login failed.';
            el.loginGateError.style.display = 'block';

        } finally {

            el.adminLoginBtn.disabled = false;
            el.adminLoginBtn.textContent = 'Login';

        }
    });

    el.adminLogoutBtn.addEventListener('click', async () => {
        try {
            await AuthAPI.logout();
        } catch (error) {
            // ignore - clearing the cookie client-side view regardless
        }
        window.location.reload();
    });

    /**
     * ==========================================
     * Dashboard Data Loading
     * ==========================================
     */
    const loadDashboard = () => {
        loadStats();
        loadOrders();
    };

    const loadStats = async () => {

        try {

            const { stats } = await AdminAPI.getStats();

            el.statTotalOrders.textContent = stats.totalOrders;
            el.statPendingOrders.textContent = stats.pendingOrders;
            el.statCompletedOrders.textContent = stats.completedOrders;
            el.statCancelledOrders.textContent = stats.cancelledOrders;
            el.statTotalCustomers.textContent = stats.totalCustomers;
            el.statTotalRevenue.textContent = formatCurrency(stats.totalRevenue);

        } catch (error) {

            console.error('Failed to load dashboard stats:', error);

        }

    };

    const loadOrders = async () => {

        el.ordersTableBody.innerHTML = `<tr class="empty-row"><td colspan="8">Loading orders...</td></tr>`;

        try {

            const { orders, pagination } = await AdminAPI.listOrders({
                search: state.search,
                orderStatus: state.orderStatus,
                paymentStatus: state.paymentStatus,
                page: state.page,
                limit: state.limit
            });

            renderOrdersTable(orders);
            renderPagination(pagination);

        } catch (error) {

            el.ordersTableBody.innerHTML = `<tr class="empty-row"><td colspan="8">Unable to load orders.</td></tr>`;

        }

    };

    const renderOrdersTable = (orders) => {

        if (!orders || orders.length === 0) {
            el.ordersTableBody.innerHTML = `<tr class="empty-row"><td colspan="8">No orders found.</td></tr>`;
            return;
        }

        el.ordersTableBody.innerHTML = '';

        orders.forEach(order => {

            const row = document.createElement('tr');
            row.dataset.orderId = order.id;

            const shortId = `#${order.id.slice(-8).toUpperCase()}`;

            // data-label powers the CSS table->card conversion on narrow
            // screens (see the @media (max-width: 768px) rules in admin.html)
            row.innerHTML = `
                <td data-label="Order ID">${shortId}</td>
                <td data-label="Customer">${AuthHelpers.escapeHtml(order.shipping.fullName)}</td>
                <td data-label="Contact">${AuthHelpers.escapeHtml(order.shipping.email)}<br><span style="color:#94a3b8;">${AuthHelpers.escapeHtml(order.shipping.phone)}</span></td>
                <td data-label="Total">${formatCurrency(order.total)}</td>
                <td data-label="Order Status"><span class="badge badge-order-${order.orderStatus}">${order.orderStatus}</span></td>
                <td data-label="Payment"><span class="badge badge-payment-${order.paymentStatus}">${order.paymentStatus}</span></td>
                <td data-label="Date">${formatDate(order.createdAt)}</td>
                <td data-label=""><button type="button" class="btn-view">View</button></td>
            `;

            row.addEventListener('click', () => openOrderDetail(order.id));

            el.ordersTableBody.appendChild(row);

        });

    };

    const renderPagination = (pagination) => {

        if (!pagination) {
            el.paginationInfo.textContent = '';
            el.prevPageBtn.disabled = true;
            el.nextPageBtn.disabled = true;
            return;
        }

        el.paginationInfo.textContent = `Page ${pagination.page} of ${pagination.pages} (${pagination.total} orders)`;
        el.prevPageBtn.disabled = pagination.page <= 1;
        el.nextPageBtn.disabled = pagination.page >= pagination.pages;

    };

    /**
     * ==========================================
     * Search & Filters
     * ==========================================
     */
    el.orderSearchInput.addEventListener('input', () => {
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
            state.search = el.orderSearchInput.value.trim();
            state.page = 1;
            loadOrders();
        }, 400);
    });

    el.orderStatusFilter.addEventListener('change', () => {
        state.orderStatus = el.orderStatusFilter.value;
        state.page = 1;
        loadOrders();
    });

    el.paymentStatusFilter.addEventListener('change', () => {
        state.paymentStatus = el.paymentStatusFilter.value;
        state.page = 1;
        loadOrders();
    });

    el.prevPageBtn.addEventListener('click', () => {
        if (state.page > 1) {
            state.page -= 1;
            loadOrders();
        }
    });

    el.nextPageBtn.addEventListener('click', () => {
        state.page += 1;
        loadOrders();
    });

    /**
     * ==========================================
     * Order Detail Modal
     * ==========================================
     */
    const closeOrderDetail = () => {
        el.orderDetailBackdrop.classList.remove('active');
        state.activeOrderId = null;
    };

    el.closeOrderDetailBtn.addEventListener('click', closeOrderDetail);
    el.orderDetailBackdrop.addEventListener('click', (e) => {
        if (e.target === el.orderDetailBackdrop) closeOrderDetail();
    });

    const openOrderDetail = async (orderId) => {

        state.activeOrderId = orderId;

        try {

            const { order } = await AdminAPI.getOrder(orderId);
            renderOrderDetail(order);

            el.orderDetailBackdrop.classList.add('active');

        } catch (error) {

            console.error('Failed to load order:', error);

        }

    };

    const renderOrderDetail = (order) => {

        el.detailOrderStatus.value = order.orderStatus;
        el.detailPaymentStatus.value = order.paymentStatus;

        el.detailCustomerInfo.innerHTML = `
            <strong>${AuthHelpers.escapeHtml(order.shipping.fullName)}</strong><br>
            ${AuthHelpers.escapeHtml(order.shipping.email)}<br>
            ${AuthHelpers.escapeHtml(order.shipping.phone)}
        `;

        el.detailShippingAddress.innerHTML = `
            ${AuthHelpers.escapeHtml(order.shipping.address)}<br>
            ${AuthHelpers.escapeHtml(order.shipping.city)}, ${AuthHelpers.escapeHtml(order.shipping.country)}<br>
            ${AuthHelpers.escapeHtml(order.shipping.postalCode)}
        `;

        el.detailTimeline.innerHTML = `
            Order placed: ${formatDate(order.createdAt)}<br>
            Last updated: ${formatDate(order.updatedAt)}
        `;

        el.detailItemsBody.innerHTML = order.items.map(item => `
            <tr>
                <td>${AuthHelpers.escapeHtml(item.name)}</td>
                <td>${item.quantity.toLocaleString()}</td>
                <td>${formatCurrency(item.price)}</td>
                <td>${formatCurrency(item.lineTotal)}</td>
            </tr>
        `).join('');

        el.detailNotes.textContent = order.notes && order.notes.trim()
            ? order.notes
            : 'No notes provided.';

    };

    el.detailOrderStatus.addEventListener('change', async () => {

        if (!state.activeOrderId) return;

        try {

            await AdminAPI.updateOrderStatus(state.activeOrderId, el.detailOrderStatus.value);
            loadOrders();
            loadStats();

        } catch (error) {

            console.error('Failed to update order status:', error);

        }

    });

    el.detailPaymentStatus.addEventListener('change', async () => {

        if (!state.activeOrderId) return;

        try {

            await AdminAPI.updatePaymentStatus(state.activeOrderId, el.detailPaymentStatus.value);
            loadOrders();
            loadStats();

        } catch (error) {

            console.error('Failed to update payment status:', error);

        }

    });

    resolveSession();

});
