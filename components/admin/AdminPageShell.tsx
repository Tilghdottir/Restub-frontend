import type { ReactNode } from "react"
import AdminSidebar from "./AdminSidebar"
import AdminSecurityControls from "./AdminSecurityControls"

export default function AdminPageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas">
      <AdminSidebar />
      <div className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
          <AdminSecurityControls />
          {children}
        </div>
      </div>
    </div>
  )
}
