"use client"

import { useState, useRef, useEffect } from "react"
import { Search, Sparkles, Globe, Bell, ChevronDown, Sun, Moon, Monitor, Check, BookOpen, Clock, GraduationCap, User, LogOut, Settings } from "lucide-react"
import { useTheme } from "next-themes"
import { signOut } from "next-auth/react"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface TopNavbarProps {
  userName: string
}

const NOTIFICATIONS = [
  {
    id: 1, read: false,
    icon: GraduationCap, color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30",
    title: "New Grade Posted",
    body: "CS402 Machine Learning — A (4.0)",
    time: "2 hours ago",
  },
  {
    id: 2, read: false,
    icon: Clock, color: "text-amber-600 bg-amber-50 dark:bg-amber-900/30",
    title: "Deadline in 3 days",
    body: "Scholarship Application — June 19, 11:59 PM",
    time: "Today",
  },
  {
    id: 3, read: false,
    icon: BookOpen, color: "text-blue-600 bg-blue-50 dark:bg-blue-900/30",
    title: "Library Book Due",
    body: "\"Clean Code\" — Return by tomorrow",
    time: "Yesterday",
  },
]

function NotificationsDropdown() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState(NOTIFICATIONS)
  const ref = useRef<HTMLDivElement>(null)
  const unread = notifications.filter((n) => !n.read).length

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const markAllRead = () => setNotifications((n) => n.map((x) => ({ ...x, read: true })))

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[9px] font-black text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
            <p className="text-sm font-black text-slate-800 dark:text-slate-100">Notifications</p>
            {unread > 0 && (
              <button onClick={markAllRead} className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1">
                <Check className="h-3 w-3" /> Mark all read
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-50 dark:divide-slate-800">
            {notifications.map((n) => {
              const Icon = n.icon
              return (
                <div
                  key={n.id}
                  className={cn(
                    "flex gap-3 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer",
                    !n.read && "bg-blue-50/40 dark:bg-blue-900/10"
                  )}
                  onClick={() => setNotifications((prev) => prev.map((x) => x.id === n.id ? { ...x, read: true } : x))}
                >
                  <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", n.color)}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-tight">{n.title}</p>
                      {!n.read && <span className="h-2 w-2 rounded-full bg-blue-500 shrink-0 mt-1" />}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{n.body}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 text-center">
            <button className="text-xs font-semibold text-blue-600 hover:text-blue-800">View all notifications</button>
          </div>
        </div>
      )}
    </div>
  )
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const options = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ]

  const CurrentIcon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        title="Toggle theme"
      >
        <CurrentIcon className="h-4.5 w-4.5" size={18} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-36 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg z-50 overflow-hidden py-1">
          {options.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => { setTheme(value); setOpen(false) }}
              className={cn(
                "flex w-full items-center gap-2.5 px-3 py-2 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors",
                theme === value ? "text-blue-600" : "text-slate-600 dark:text-slate-300"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
              {theme === value && <Check className="h-3.5 w-3.5 ml-auto" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function UserDropdown({ userName }: { userName: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const initials = userName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  return (
    <div ref={ref} className="relative ml-1">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 text-white text-xs font-black shadow">
          {initials}
        </div>
        <div className="hidden sm:block text-left">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-none">{userName}</p>
          <p className="text-xs text-slate-400 mt-0.5 leading-none">Student</p>
        </div>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg z-50 overflow-hidden py-1">
          <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{userName}</p>
            <p className="text-xs text-slate-400">Student</p>
          </div>
          <Link
            href="/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <User className="h-4 w-4" /> View Profile
          </Link>
          <Link
            href="/settings"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Settings className="h-4 w-4" /> Settings
          </Link>
          <div className="border-t border-slate-100 dark:border-slate-800 mt-1 pt-1">
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function LanguageDropdown() {
  const [open, setOpen] = useState(false)
  const [lang, setLang] = useState("EN")
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const languages = [
    { code: "EN", label: "English" },
    { code: "PL", label: "Polski" },
  ]

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <Globe className="h-4 w-4" />
        <span>{lang}</span>
        <ChevronDown className="h-3 w-3 text-slate-400" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-36 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg z-50 overflow-hidden py-1">
          {languages.map(({ code, label }) => (
            <button
              key={code}
              onClick={() => { setLang(code); setOpen(false) }}
              className={cn(
                "flex w-full items-center justify-between px-3 py-2 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors",
                lang === code ? "text-blue-600" : "text-slate-600 dark:text-slate-300"
              )}
            >
              <span>{label}</span>
              {lang === code && <Check className="h-3.5 w-3.5" />}
            </button>
          ))}
          <div className="px-3 py-1.5 border-t border-slate-100 dark:border-slate-800">
            <p className="text-[10px] text-slate-400">AI responds in your language</p>
          </div>
        </div>
      )}
    </div>
  )
}

export function TopNavbar({ userName }: TopNavbarProps) {
  return (
    <header className="flex h-[60px] shrink-0 items-center gap-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6">
      <div className="flex flex-1 items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 max-w-lg">
        <Search className="h-4 w-4 shrink-0 text-slate-400" />
        <input
          placeholder="Ask UniAssistant anything..."
          className="flex-1 bg-transparent text-sm text-slate-600 dark:text-slate-300 outline-none placeholder:text-slate-400"
        />
        <Sparkles className="h-4 w-4 shrink-0 text-blue-500" />
      </div>

      <div className="flex items-center gap-1 ml-auto">
        <LanguageDropdown />
        <ThemeToggle />
        <NotificationsDropdown />
        <UserDropdown userName={userName} />
      </div>
    </header>
  )
}
