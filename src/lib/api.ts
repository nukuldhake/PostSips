const BASE_URL = "http://127.0.0.1:8000";

export const api = {
    // Return the currently logged in user ID from local storage
    getUserId: () => {
        return localStorage.getItem("bf_user_id");
    },

    // Set the logged in user ID to local storage
    setUserId: (id: string) => {
        localStorage.setItem("bf_user_id", id);
    },

    // Remove user ID from local storage (logout)
    logout: () => {
        localStorage.removeItem("bf_user_id");
    },

    // Perform a generic fetch
    fetch: async (endpoint: string, options: RequestInit = {}) => {
        const url = `${BASE_URL}${endpoint}`;

        // Set default headers
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        const response = await fetch(url, {
            ...options,
            headers,
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || "An unexpected error occurred");
        }

        return response.json();
    }
};
