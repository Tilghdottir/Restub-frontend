import type { ReactNode } from "react"
import AdminAccessDenied from "../../../../components/admin/AdminAccessDenied"
import { hasStaffPermission } from "../../../../lib/auth/server"

export default async function CheckoutsLayout({
  children,
}: {
  children: ReactNode
}) {
  if (!(await hasStaffPermission("orders:resolve"))) {
    return <AdminAccessDenied />
  }
  return children
}
