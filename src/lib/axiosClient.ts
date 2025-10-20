import axios, { type AxiosError, type AxiosResponse } from "axios";

export const axiosClient = axios.create({
	baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080",
	timeout: 15000,
	headers: {
		"Content-Type": "application/json",
		Accept: "application/json",
	},
});

axiosClient.interceptors.response.use(
	(response: AxiosResponse) => response,
	(error: AxiosError<{ message?: string }>) => {
		// Normalize error object
		const message =
			error.response?.data?.message || error.message || "Unknown error";
		return Promise.reject(new Error(message));
	}
);
