/**
 * ==========================================
 * Product API
 * ==========================================
 */

window.ProductAPI = (() => {

    const BASE_URL = `${window.API_ORIGIN}/api/products`;

    const request = async (endpoint = "") => {

        let response;

        try {

            response = await fetch(`${BASE_URL}${endpoint}`, { credentials: "include" });

        } catch (networkError) {

            throw new Error("Unable to reach the server. Please check your connection.");

        }

        const data = await response.json();

        if (!response.ok) {

            const requestError = new Error(data.message || "Something went wrong.");
            requestError.status = response.status;
            throw requestError;

        }

        return data;

    };

    const listProducts = () => request();

    const getProduct = (productId) => request(`/${encodeURIComponent(productId)}`);

    return {
        listProducts,
        getProduct
    };

})();
