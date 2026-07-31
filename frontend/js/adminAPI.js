/**
 * ==========================================
 * Admin API
 * ==========================================
 */

window.AdminAPI = (() => {

    const BASE_URL = `${window.API_ORIGIN}/api/admin`;

    const request = async (endpoint = "", method = "GET", body = null) => {

        const options = {
            method,
            credentials: "include",
            headers: { "Content-Type": "application/json" }
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        let response;

        try {

            response = await fetch(`${BASE_URL}${endpoint}`, options);

        } catch (networkError) {

            throw new Error("Unable to reach the server. Please check your connection.");

        }

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {

            const requestError = new Error(data.message || "Something went wrong.");
            requestError.status = response.status;
            requestError.fields = data.errors || null;

            throw requestError;

        }

        return data;

    };

    const getStats = () => request("/stats");

    const listOrders = (params = {}) => {

        const query = new URLSearchParams(
            Object.fromEntries(
                Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
            )
        ).toString();

        return request(`/orders${query ? `?${query}` : ""}`);

    };

    const getOrder = (orderId) => request(`/orders/${encodeURIComponent(orderId)}`);

    const updateOrderStatus = (orderId, orderStatus) =>
        request(`/orders/${encodeURIComponent(orderId)}/status`, "PATCH", { orderStatus });

    const updatePaymentStatus = (orderId, paymentStatus) =>
        request(`/orders/${encodeURIComponent(orderId)}/payment-status`, "PATCH", { paymentStatus });

    return {
        getStats,
        listOrders,
        getOrder,
        updateOrderStatus,
        updatePaymentStatus
    };

})();
