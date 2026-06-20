"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import {
  LayoutDashboard, BookOpen, GraduationCap, User,
  Calendar, ClipboardList, Library, DollarSign,
  Users, Headphones, LogOut, Menu, X, FileText, Settings,
} from "lucide-react"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, active: true },
  { href: "/courses", label: "My Courses", icon: BookOpen, active: true },
  { href: "/calendar", label: "Calendar", icon: Calendar, active: true },
  { href: "/schedule", label: "Schedule", icon: ClipboardList, active: true },
  { href: "/grades", label: "Grades", icon: GraduationCap, active: true },
  { href: "/transcript", label: "Transcript", icon: FileText, active: true },
  { href: "#", label: "Library", icon: Library, active: false },
  { href: "#", label: "Financial Aid", icon: DollarSign, active: false },
  { href: "#", label: "Campus Life", icon: Users, active: false },
  { href: "/support", label: "Support", icon: Headphones, active: true },
]

interface SidebarProps {
  userName: string
  studentId: string
}

function SidebarContent({ userName, studentId, onClose }: SidebarProps & { onClose?: () => void }) {
  const pathname = usePathname()
  const initials = userName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)

  return (
    <div className="flex h-full flex-col bg-[#0f1f35]">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500">
            <span className="text-white font-black text-sm">U</span>
          </div>
          <span className="text-white font-black text-lg tracking-tight">UniAssist</span>
        </div>
        {onClose && (
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ href, label, icon: Icon, active }) => {
          const isActive = active && (pathname === href || pathname.startsWith(href + "/"))
          const isDisabled = href === "#"
          return (
            <Link
              key={label + href}
              href={href}
              onClick={isDisabled ? (e) => e.preventDefault() : onClose}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-blue-600 text-white shadow-md"
                  : isDisabled
                  ? "text-slate-600 cursor-default"
                  : "text-slate-400 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon size={17} className="shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom nav items */}
      <div className="px-3 pb-1 space-y-0.5">
        <Link
          href="/profile"
          onClick={onClose}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
            pathname === "/profile"
              ? "bg-blue-600 text-white"
              : "text-slate-400 hover:bg-white/10 hover:text-white"
          )}
        >
          <User size={17} className="shrink-0" />
          Profile
        </Link>
        <button className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-white/10 hover:text-white transition-all">
          <Settings size={17} className="shrink-0" />
          Settings
        </button>
      </div>

      {/* User card */}
      <div className="mx-3 mb-4 mt-2 rounded-xl bg-white/10 border border-white/10 p-3">
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 text-white text-xs font-black">
              {initials}
            </div>
            <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 border-2 border-[#0f1f35]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{userName}</p>
            <span className="text-[10px] text-emerald-400 font-medium">● Online</span>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-slate-500 hover:text-slate-300 transition-colors"
            title="Sign out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}

export function Sidebar({ userName, studentId }: SidebarProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <aside className="hidden lg:flex w-56 shrink-0 flex-col h-screen sticky top-0">
        <SidebarContent userName={userName} studentId={studentId} />
      </aside>

      <button
        onClick={() => setOpen(true)}
        className="fixed top-4 left-4 z-40 lg:hidden flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f1f35] text-white shadow"
      >
        <Menu className="h-5 w-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />
      )}

      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-56 lg:hidden transition-transform duration-300",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        <SidebarContent userName={userName} studentId={studentId} onClose={() => setOpen(false)} />
      </aside>
    </>
  )
}
