import axios from "axios";

import { AxiosRequestConfig } from "axios";

export interface ApiRequestOptions {
  method?: AxiosRequestConfig["method"];
  body?: unknown;
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
  [key: string]: unknown;
}

export const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 10_000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request logging
axiosInstance.interceptors.request.use((config) => {
  if (process.env.NODE_ENV !== "production") {
    console.debug(`[api] → ${config.method?.toUpperCase()} ${config.url}`);
  }
  return config;
});

// Response error normalization
axiosInstance.interceptors.response.use(
  (res) => res,
  (error) => {
    const normalized = {
      status: error.response?.status,
      message:
        typeof error.response?.data === "string"
          ? error.response.data
          : error.response?.data?.message ?? error.message,
      data: error.response?.data,
    };
    return Promise.reject(normalized);
  }
);
