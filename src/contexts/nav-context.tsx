import { createContext, useContext } from "react"
import type { MenuId } from "@/lib/permissions"

/** Badge jumlah per menu sidebar (mis. pesanan ditahan) yang dipasok oleh App. */
export const NavBadgesContext = createContext<Partial<Record<MenuId, number>>>({})

export function useNavBadges() {
  return useContext(NavBadgesContext)
}
