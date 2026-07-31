/**
 * ==========================================
 * Cart API
 * ==========================================
 */

window.CartAPI = (() => {

    const BASE_URL = `${window.API_ORIGIN}/api/cart`;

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

        const data = await response.json();

        if (!response.ok) {

            const requestError = new Error(data.message || "Something went wrong.");
            requestError.status = response.status;
            requestError.fields = data.errors || null;

            throw requestError;

        }

        return data;

    };

    const getCart = () => request();

    const addItem = (productId, quantity) =>
        request("/items", "POST", { productId, quantity });

    const updateItemQuantity = (productId, quantity) =>
        request(`/items/${encodeURIComponent(productId)}`, "PATCH", { quantity });

    const removeItem = (productId) =>
        request(`/items/${encodeURIComponent(productId)}`, "DELETE");

    const clearCart = () => request("", "DELETE");

    return {
        getCart,
        addItem,
        updateItemQuantity,
        removeItem,
        clearCart
    };

})();
