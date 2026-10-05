import { http, tokenStorage } from "./client"

export interface TenantInfo {
  id: string
  name: string
  initials: string
}

export interface UserProfile {
  id: string
  name: string
  email: string
  role?: string
  tenant?: TenantInfo | null
  phone_number?: string
  created_at?: string
  updated_at?: string
}

export interface LoginResponse {
  access_token: string
  user: {
    id: string
    name: string
    email: string
  }
}

export interface PinVerifyResponse {
  access_token: string
  user?: {
    id: string
    name: string
    email: string
    role?: string
  }
}

export interface JwtTokenPayload {
  id?: number | string
  email?: string
  name?: string
  tenant_id?: number | string
  role?: string
  pin_verified?: boolean
  exp?: number
  iat?: number
  [key: string]: unknown
}

/**
 * Decodes standard JWT payload without external libraries.
 */
export function parseJwtPayload(token: string | null): JwtTokenPayload | null {
  if (!token) return null
  try {
    const parts = token.split(".")
    if (parts.length < 2) return null
    const base64Url = parts[1]
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/")
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=")
    if (typeof atob === "function") {
      const decoded = atob(padded)
      return JSON.parse(decoded)
    }
    return null
  } catch {
    return null
  }
}

/**
 * Creates a mock JWT for unit tests.
 */
export function createMockJwt(payload: Record<string, unknown>): string {
  const encode = (obj: unknown) => {
    const str = JSON.stringify(obj)
    if (typeof btoa === "function") {
      return btoa(str)
    }
    if (typeof Buffer !== "undefined") {
      return Buffer.from(str).toString("base64")
    }
    return str
  }
  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(payload)}.signature`
}

/**
 * Authenticates user credentials via POST /auth/login
 * and persists the access token.
 */
export async function loginApi(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const result = await http.post<LoginResponse>("/auth/login", {
    email,
    password,
  })

  if (result?.access_token) {
    tokenStorage.set(result.access_token)
  }

  return result
}

/**
 * Verifies cashier PIN via POST /auth/pin
 * and persists the new access token with pin_verified: true.
 */
export async function verifyPinApi(pin: string): Promise<PinVerifyResponse> {
  const result = await http.post<PinVerifyResponse>("/auth/pin", { pin })

  if (result?.access_token) {
    tokenStorage.set(result.access_token)
  }

  return result
}

/**
 * Retrieves the current authenticated user profile via GET /auth/profile
 */
export async function getProfileApi(): Promise<UserProfile> {
  return http.get<UserProfile>("/auth/profile")
}

/**
 * Clears the stored session token
 */
export function logoutApi(): void {
  tokenStorage.remove()
}
