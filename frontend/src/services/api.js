import axios from "axios";
import conf from "../conf/conf.js";

const api = axios.create({
    baseURL: conf.apiURL,
    withCredentials: true,
});

let isRefreshing = false;
let waitingRequests = [];

const processQueue = (error) => {
    waitingRequests.forEach(({ resolve, reject }) => {
        if (error) {
            reject(error);
        } else {
            resolve();
        }
    });

    waitingRequests = [];
};

api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status !== 401 ||
            originalRequest._retry ||
            originalRequest.url?.includes("/refresh-token") ||
            error.response?.data?.message === "Invalid credentials"
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        // the session is over, so load public pages again without the old cookies
        const loadAsGuest = (refreshError) =>
            originalRequest.allowGuest
                ? api({ ...originalRequest, withCredentials: false })
                : Promise.reject(refreshError);

        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                waitingRequests.push({
                    resolve,
                    reject,
                });
            }).then(() => api(originalRequest), loadAsGuest);
        }

        isRefreshing = true;

        try {
            await api.post("/users/refresh-token");

            processQueue(null);

            return api(originalRequest);
        } catch (refreshError) {
            processQueue(refreshError);

            return loadAsGuest(refreshError);
        } finally {
            isRefreshing = false;
        }
    }
);

export default api;
