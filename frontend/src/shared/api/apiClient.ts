import axios, { AxiosRequestConfig } from "axios";
import {ApiRequestOptions, axiosInstance} from "@/shared/api/axiosInstance";

export async function apiClient<T = unknown>(
  endpoint: string,
  {method = "GET", body, params, headers, ...customConfig}: ApiRequestOptions = {}
): Promise<T> {
  const config: AxiosRequestConfig = {
    method,
    url: endpoint,
    headers: headers ? {...headers} : undefined,
    data: body,
    params,
    ...customConfig,
  };

  try {
    const response = await axiosInstance.request<T>(config);
    return response.status === 204 ? ({} as T) : response.data;
  } catch (e: unknown) {
    if (axios.isAxiosError(e)) {
      // if (e.response) {
      //   if (e.response.status >= 500) console.error(e);
      //   handleError(e.response);
      // }
      console.error(e);
      throw e;
    }
    console.error(e);
    throw e;
  }
}
