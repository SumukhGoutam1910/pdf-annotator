import { AuthGuard } from "@/components/auth-guard"
import { Dashboard } from "@/components/dashboard-enhanced"

export default function DashboardPage() {
  return (
    <AuthGuard>
      <Dashboard />
    </AuthGuard>
  )
}
