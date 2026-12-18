import { useCallback, useContext } from "react";
import { API_BASE_URL } from "../config";
import AuthContext from "../auth/AuthContext";
import useRefreshAccessToken from "../auth/useRefreshAccessToken";

/**
 * Error returned by the API.
 * `hasServerMessage` is true when the message is meant to be shown to the user (provided by the server or a known status code).
 */
export class ApiError extends Error {
  status: number;
  hasServerMessage: boolean;

  constructor(message: string, status: number, hasServerMessage = false) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.hasServerMessage = hasServerMessage;
  }
}

/** Fallback messages for known status codes, used when the server did not send `errMessage` */
const DEFAULT_ERROR_MESSAGES: Record<number, string> = {
  402: "You have run out of tokens. Contact administrator to expand monthly limit.",
  403: "Your account has been blocked. Contact administrator to unblock your account.",
  426: "Your account is not yet activated.",
  503: "The app's monthly translation budget is used up. Please try again next month or contact administrator.",
};

/** Try to read `errMessage` from a JSON error response */
const readErrorMessage = async (response: Response): Promise<string> => {
  try {
    const json = await response.json();
    return typeof json?.errMessage === "string" ? json.errMessage.trim() : "";
  } catch {
    return "";
  }
};

type RequestMethod = "POST" | "GET" | "PATCH" | "DELETE";

type RequestOptions = {
  method: RequestMethod;
  headers: HeadersInit & { Authorization: string } & {
    "Content-Type"?: string | undefined;
  };
  signal?: AbortSignal;
  body?: BodyInit | string;
};

const useFetchPrivate = () => {
  const { getAccessToken } = useContext(AuthContext);
  const refreshAccessToken = useRefreshAccessToken();

  const fetchPrivate = useCallback(
    async (
      url: string,
      method: RequestMethod = "GET",
      data: unknown,
      signal?: AbortSignal,
      page?: number,
      limit?: number,
      hasFiles?: boolean
    ) => {
      const options: RequestOptions = {
        method,
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
          Accept: hasFiles ? "*/*" : "application/json",
        },
        signal,
      };

      if (!hasFiles) options.headers["Content-Type"] = "application/json";

      // const reqHeaders = new Headers(options.headers);
      // options.headers = reqHeaders;

      let requestUrl = `${API_BASE_URL}/${url}`;
      if (page && limit)
        requestUrl = `${requestUrl}?page=${page}&limit=${limit}`;

      if (data !== null) {
        options.body = hasFiles ? (data as FormData) : JSON.stringify(data);
      }

      // Fetch data from backend using latest access token value
      let response = await fetch(requestUrl, options);

      // If server replies that access token has expired - try to refresh token and repeat request
      if (!response.ok && response.status === 401) {
        const newAccessToken = await refreshAccessToken();

        // options.headers?.set("Authorization", `Bearer ${newAccessToken}`);

        options.headers.Authorization = `Bearer ${newAccessToken}`;
        response = await fetch(requestUrl, options);
      }

      // If all attempts to fetch data fail - throw error
      if (!response.ok) {
        // The API returns `{ errMessage }` for most errors - prefer it when present
        const serverMessage = await readErrorMessage(response);

        throw new ApiError(
          serverMessage ||
            DEFAULT_ERROR_MESSAGES[response.status] ||
            `useFetchPrivate: Failed second attempt to fetch data from endpoint ${url}.`,
          response.status,
          Boolean(serverMessage || DEFAULT_ERROR_MESSAGES[response.status])
        );
      }

      // Successfully deleted data - no json returned
      if (response.status === 204) {
        return null;
      }

      const json = await response.json();

      if (page && limit) return [json.data, json.currentPage, json.totalPages];
      return json.data;
    },
    [getAccessToken, refreshAccessToken]
  );

  return fetchPrivate;
};

export default useFetchPrivate;
