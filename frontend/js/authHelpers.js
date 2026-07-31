
window.AuthHelpers = (() => {

    const $ = (selector) => document.querySelector(selector);

    const $$ = (selector) => document.querySelectorAll(selector);

    const getValue = (id) => {
        const element = document.getElementById(id);
        return element ? element.value.trim() : "";
    };

    const setValue = (id, value = "") => {
        const element = document.getElementById(id);

        if (element) {
            element.value = value;
        }
    };

    const clearInputs = (...ids) => {

        ids.forEach(id => {

            const element = document.getElementById(id);

            if (element) {
                element.value = "";
            }

        });

    };

    const clearErrors = () => {

        document
            .querySelectorAll(".error-msg")
            .forEach(error => {

                error.textContent = "";

            });

    };

    const showFieldError = (id, message) => {

        const error = document.getElementById(id);

        if (error) {

            error.textContent = message;

        }

    };

    const setButtonLoading = (
        button,
        loadingText,
        isLoading
    ) => {

        if (!button) return;

        if (isLoading) {

            if (!button.dataset.originalText) {
                button.dataset.originalText = button.textContent;
            }

            button.disabled = true;
            button.textContent = loadingText;

        } else {

            button.disabled = false;

            if (button.dataset.originalText) {

                button.textContent =
                    button.dataset.originalText;

            }

        }

    };

    const capitalize = (text = "") => {

        if (!text) return "";

        return text.charAt(0).toUpperCase() +
            text.slice(1);

    };

    const delay = (ms) =>
        new Promise(resolve =>
            setTimeout(resolve, ms)
        );

    const escapeHtmlMap = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    };

    const escapeHtml = (value = "") =>
        String(value).replace(/[&<>"']/g, char => escapeHtmlMap[char]);

    return {

        $,
        $$,
        getValue,
        setValue,
        clearInputs,
        clearErrors,
        showFieldError,
        setButtonLoading,
        capitalize,
        delay,
        escapeHtml

    };

})();