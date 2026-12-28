
const API_BASE_URL = "http://localhost:5000/api";

const apiFetch = (endpoint, options = {}) => {
    const token = localStorage.getItem("token");

    return fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            ...options.headers,
            Authorization: token ? `Bearer ${token}` : ""
        }
    });
};

export default apiFetch;
