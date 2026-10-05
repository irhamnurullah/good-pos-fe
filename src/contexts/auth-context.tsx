import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react"
import {
  loginApi,
  verifyPinApi,
  getProfileApi,
  logoutApi,
  parseJwtPayload,
  type UserProfile,
  type LoginResponse,
  type PinVerifyResponse,
} from "@/lib/api/auth"
import { tokenStorage } from "@/lib/api/client"

export interface AuthContextValue {
  user: UserProfile | null
  token: string | null
  isAuthenticated: boolean
  isPinVerified: boolean
  isLoading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<LoginResponse>
  verifyPin: (pin: string) => Promise<PinVerifyResponse>
  logout: () => void
  refreshProfile: () => Promise<UserProfile | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export interface AuthProviderProps {
  children: ReactNode
  initialUser?: UserProfile | null
  initialToken?: string | null
  initialPinVerified?: boolean
  skipInitialCheck?: boolean
}

export function getInitials(name?: string | null): string {
  if (!name) return "AL"
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "AL"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export function AuthProvider({
  children,
  initialUser = null,
  initialToken = null,
  initialPinVerified,
  skipInitialCheck = false,
}: AuthProviderProps) {
  const [user, setUser] = useState<UserProfile | null>(initialUser)
  const [token, setToken] = useState<string | null>(
    () => initialToken ?? (typeof window !== "undefined" ? tokenStorage.get() : null),
  )
  const [isPinVerified, setIsPinVerified] = useState<boolean>(() => {
    if (initialPinVerified !== undefined) return initialPinVerified
    const activeToken =
      initialToken ?? (typeof window !== "undefined" ? tokenStorage.get() : null)
    return Boolean(parseJwtPayload(activeToken)?.pin_verified)
  })
  const [isLoading, setIsLoading] = useState<boolean>(() => {
    if (initialUser || skipInitialCheck) return false
    return typeof window !== "undefined" && Boolean(tokenStorage.get())
  })
  const [error, setError] = useState<string | null>(null)

  const refreshProfile = useCallback(async (): Promise<UserProfile | null> => {
    try {
      const profile = await getProfileApi()
      setUser(profile)
      setError(null)
      return profile
    } catch {
      // Token is expired or invalid
      logoutApi()
      setUser(null)
      setToken(null)
      setIsPinVerified(false)
      return null
    }
  }, [])

  // Check stored token and load profile on mount
  useEffect(() => {
    if (skipInitialCheck || initialUser) {
      return
    }

    const storedToken = tokenStorage.get()
    if (!storedToken) {
      setIsLoading(false)
      setIsPinVerified(false)
      return
    }

    setToken(storedToken)
    if (initialPinVerified === undefined) {
      setIsPinVerified(Boolean(parseJwtPayload(storedToken)?.pin_verified))
    }
    let isMounted = true

    getProfileApi()
      .then((profile) => {
        if (isMounted) {
          setUser(profile)
          setError(null)
        }
      })
      .catch(() => {
        if (isMounted) {
          logoutApi()
          setUser(null)
          setToken(null)
          setIsPinVerified(false)
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [skipInitialCheck, initialUser, initialPinVerified])

  const login = useCallback(
    async (email: string, password: string): Promise<LoginResponse> => {
      setError(null)
      const res = await loginApi(email, password)
      setToken(res.access_token)
      setIsPinVerified(false)

      // Fetch fresh profile from GET /auth/profile to populate user details
      try {
        const profile = await getProfileApi()
        setUser(profile)
      } catch {
        // Fallback to user data returned by login response if profile fetch fails
        setUser({
          id: res.user.id,
          name: res.user.name,
          email: res.user.email,
        })
      }

      return res
    },
    [],
  )

  const verifyPin = useCallback(async (pin: string): Promise<PinVerifyResponse> => {
    setError(null)
    const res = await verifyPinApi(pin)
    setToken(res.access_token)
    setIsPinVerified(true)

    try {
      const profile = await getProfileApi()
      setUser(profile)
    } catch {
      // Keep existing profile
    }

    return res
  }, [])

  const logout = useCallback(() => {
    logoutApi()
    setUser(null)
    setToken(null)
    setIsPinVerified(false)
    setError(null)
  }, [])

  const value: AuthContextValue = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    isPinVerified,
    isLoading,
    error,
    login,
    verifyPin,
    logout,
    refreshProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export function useOptionalAuth(): AuthContextValue | null {
  return useContext(AuthContext)
}
