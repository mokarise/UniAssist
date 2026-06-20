import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { TopNavbar } from "@/components/top-navbar"
import { AIChatPanel } from "@/components/ai-chat-panel"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/login")

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950" style={{ overflow: "hidden" }}>
      <Sidebar userName={session.user.name} studentId={session.user.studentId ?? ""} />

      <div className="flex flex-col flex-1" style={{ minWidth: 0, overflow: "hidden" }}>
        <TopNavbar userName={session.user.name} />

        <div className="flex flex-1" style={{ minHeight: 0 }}>
          <main className="flex-1" style={{ overflowY: "auto", minWidth: 0 }}>
            {children}
          </main>
          <AIChatPanel />
        </div>
      </div>
    </div>
  )
}
