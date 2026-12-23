import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import type { ApiErrorBody, ApiSuccess, Paginated } from "@/types";

/**
 * HTTP-клиент для PHP REST API.
 *  - withCredentials: браузер отправляет HttpOnly cookie сессии;
 *  - CSRF: перед первым изменяющим запросом токен запрашивается у API
 *    и передаётся в заголовке X-CSRF-Token; при ответе CSRF_TOKEN_MISMATCH
 *    токен обновляется и запрос повторяется один раз;
 *  - ошибки приводятся к единому классу ApiError с сообщением на русском.
 */

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

export const http = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 15000,
  headers: { Accept: "application/json", "X-Requested-With": "XMLHttpRequest" },
});

let csrfToken: string | null = null;
let csrfRequest: Promise<string> | null = null;

export function setCsrfToken(token: string | null) {
  csrfToken = token;
}

async function fetchCsrfToken(): Promise<string> {
  csrfRequest ??= http
    .get<ApiSuccess<{ csrf_token: string }>>("/auth/csrf")
    .then((res) => {
      csrfToken = res.data.data.csrf_token;
      return csrfToken;
    })
    .finally(() => {
      csrfRequest = null;
    });
  return csrfRequest;
}

const MUTATING = ["post", "put", "patch", "delete"];

http.interceptors.request.use(async (config) => {
  if (MUTATING.includes((config.method ?? "get").toLowerCase())) {
    const token = csrfToken ?? (await fetchCsrfToken());
    config.headers.set("X-CSRF-Token", token);
  }
  return config;
});

http.interceptors.response.use(
  (response) => {
    const token = (response.data as ApiSuccess<{ csrf_token?: string }>)?.data?.csrf_token;
    if (typeof token === "string") csrfToken = token;
    return response;
  },
  async (error: AxiosError<ApiErrorBody>) => {
    const config = error.config as (AxiosRequestConfig & { _retried?: boolean }) | undefined;
    if (error.response?.data?.error?.code === "CSRF_TOKEN_MISMATCH" && config && !config._retried) {
      config._retried = true;
      csrfToken = null;
      await fetchCsrfToken();
      return http(config);
    }
    return Promise.reject(ApiError.from(error));
  },
);

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
    public details: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }

  static from(error: AxiosError<ApiErrorBody>): ApiError {
    if (!error.response) {
      return new ApiError(
        "Сервер недоступен. Проверьте подключение к интернету и что API запущен.",
        0,
        "NETWORK_ERROR",
      );
    }
    const body = error.response.data?.error;
    return new ApiError(
      body?.message ?? "Не удалось выполнить запрос",
      error.response.status,
      body?.code ?? "UNKNOWN",
      body?.details ?? {},
    );
  }

  /** Первая ошибка по каждому полю — для отображения в форме. */
  fieldErrors(): Record<string, string> {
    return Object.fromEntries(
      Object.entries(this.details).map(([field, messages]) => [field, messages[0]?.replace(/^[^:]+:\s*/, "") ?? ""]),
    );
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Что-то пошло не так";
}

/* Короткие обёртки: возвращают поле data из ответа { success, data } */

export async function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const res = await http.get<ApiSuccess<T>>(url, { params });
  return res.data.data;
}

export async function getPaginated<T>(url: string, params?: Record<string, unknown>): Promise<Paginated<T>> {
  const res = await http.get<ApiSuccess<T[]>>(url, { params });
  return { items: res.data.data, meta: res.data.meta! };
}

export async function post<T>(url: string, body?: unknown): Promise<T> {
  const res = await http.post<ApiSuccess<T>>(url, body);
  return res.data.data;
}

export async function put<T>(url: string, body?: unknown): Promise<T> {
  const res = await http.put<ApiSuccess<T>>(url, body);
  return res.data.data;
}

export async function del<T>(url: string): Promise<T> {
  const res = await http.delete<ApiSuccess<T>>(url);
  return res.data.data;
}
