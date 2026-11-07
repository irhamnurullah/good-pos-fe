/**
 * API response format contract from backend
 */
export interface ApiResponse<T> {
  status: number
  data: T
  message?: string
}

export interface ApiErrorResponse {
  status: number
  data: null
  message: string
}

export class ApiError extends Error {
  status: number
  data: unknown

  constructor(message: string, status: number, data: unknown = null) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.data = data
  }
}

const TOKEN_STORAGE_KEY = "pos_auth_token"

export const tokenStorage = {
  get: (): string | null => {
    if (typeof window === "undefined") return null
    return localStorage.getItem(TOKEN_STORAGE_KEY)
  },
  set: (token: string): void => {
    if (typeof window === "undefined") return
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
  },
  remove: (): void => {
    if (typeof window === "undefined") return
    localStorage.removeItem(TOKEN_STORAGE_KEY)
  },
}

export function getApiBaseUrl(): string {
  const envUrl = import.meta.env?.VITE_API_URL
  if (envUrl) {
    return envUrl.replace(/\/+$/, "")
  }
  return "http://localhost:3001"
}

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>
  token?: string | null
}

/**
 * Standard HTTP Client:
 * 1. Resolves base URL via VITE_API_URL (defaults to http://localhost:3001).
 * 2. Automatically attaches Authorization header if token exists or passed.
 * 3. Treats all IDs as strings.
 * 4. Unwraps backend { status, data, message } response returning `data`.
 */
export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const baseUrl = getApiBaseUrl()
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`
  let url = `${baseUrl}${cleanEndpoint}`

  if (options.params) {
    const searchParams = new URLSearchParams()
    for (const [key, val] of Object.entries(options.params)) {
      if (val !== undefined && val !== null) {
        searchParams.append(key, String(val))
      }
    }
    const queryString = searchParams.toString()
    if (queryString) {
      url += (url.includes("?") ? "&" : "?") + queryString
    }
  }

  const token = options.token !== undefined ? options.token : tokenStorage.get()

  const headers = new Headers(options.headers || {})
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json")
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  const response = await fetch(url, {
    ...options,
    headers,
  })

  // Handle empty responses (e.g. 204 No Content)
  if (response.status === 204) {
    return null as unknown as T
  }

  let body: unknown
  const contentType = response.headers.get("content-type")
  if (contentType && contentType.includes("application/json")) {
    body = await response.json()
  } else {
    body = await response.text()
  }

  if (!response.ok) {
    const errorBody = body as ApiErrorResponse | undefined
    const message = errorBody?.message || response.statusText || "Request failed"
    throw new ApiError(message, response.status, errorBody?.data ?? body)
  }

  // Backend wraps responses in { status, data, message? }
  if (body && typeof body === "object" && "data" in body) {
    const apiResponse = body as ApiResponse<T>
    return apiResponse.data
  }

  return body as T
}

export const http = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    apiClient<T>(endpoint, { ...options, method: "GET" }),

  post: <T>(endpoint: string, data?: unknown, options?: RequestOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    }),

  patch: <T>(endpoint: string, data?: unknown, options?: RequestOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: data ? JSON.stringify(data) : undefined,
    }),

  put: <T>(endpoint: string, data?: unknown, options?: RequestOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    }),

  delete: <T>(endpoint: string, options?: RequestOptions) =>
    apiClient<T>(endpoint, { ...options, method: "DELETE" }),
}
