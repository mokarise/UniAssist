"use client"

import { useState } from "react"
import { Bell, Moon, Globe, Shield, Mail, Smartphone, Eye, EyeOff, Check } from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={cn(
        "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
        enabled ? "bg-blue-600" : "bg-slate-200 dark:bg-slate-700"
      )}
    >
      <span className={cn(
        "inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
        enabled ? "translate-x-6" : "translate-x-1"
      )} />
    </button>
  )
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const [saved, setSaved] = useState(false)

  const [notifications, setNotifications] = useState({
    gradePosted: true,
    deadlineReminder: true,
    announcements: true,
    emailDigest: false,
    smsAlerts: false,
  })

  const [privacy, setPrivacy] = useState({
    showOnlineStatus: true,
    showGpaToAdvisors: true,
  })

  const save = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const Section = ({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) => (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="flex items-center gap-2.5 px-6 py-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/30">
          <Icon className="h-4 w-4 text-blue-600" />
        </div>
        <h2 className="font-black text-slate-800 dark:text-slate-100">{title}</h2>
      </div>
      <div className="divide-y divide-slate-50 dark:divide-slate-800">{children}</div>
    </div>
  )

  const Row = ({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between px-6 py-4">
      <div>
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</p>
        {description && <p className="text-xs text-slate-400 mt-0.5">{description}</p>}
      </div>
      {children}
    </div>
  )

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100">Settings</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your preferences and account settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Notifications */}
        <Section title="Notifications" icon={Bell}>
          <Row label="New Grade Posted" description="Get notified when a grade is added">
            <Toggle enabled={notifications.gradePosted} onChange={(v) => setNotifications(p => ({ ...p, gradePosted: v }))} />
          </Row>
          <Row label="Deadline Reminders" description="Alerts 3 days before deadlines">
            <Toggle enabled={notifications.deadlineReminder} onChange={(v) => setNotifications(p => ({ ...p, deadlineReminder: v }))} />
          </Row>
          <Row label="Announcements" description="University-wide notices">
            <Toggle enabled={notifications.announcements} onChange={(v) => setNotifications(p => ({ ...p, announcements: v }))} />
          </Row>
          <Row label="Email Digest" description="Weekly summary by email">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-slate-400" />
              <Toggle enabled={notifications.emailDigest} onChange={(v) => setNotifications(p => ({ ...p, emailDigest: v }))} />
            </div>
          </Row>
          <Row label="SMS Alerts" description="Critical alerts via text message">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-slate-400" />
              <Toggle enabled={notifications.smsAlerts} onChange={(v) => setNotifications(p => ({ ...p, smsAlerts: v }))} />
            </div>
          </Row>
        </Section>

        {/* Appearance */}
        <Section title="Appearance" icon={Moon}>
          <Row label="Theme" description="Choose your preferred colour scheme">
            <div className="flex gap-2">
              {[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
                { value: "system", label: "Auto" },
              ].map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setTheme(value)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold border transition-all",
                    theme === value
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-300"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </Row>

          <Row label="Language" description="Interface display language">
            <select className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-sm text-slate-700 dark:text-slate-200 outline-none">
              <option value="en">English</option>
              <option value="pl">Polski</option>
            </select>
          </Row>
        </Section>

        {/* Privacy */}
        <Section title="Privacy" icon={Eye}>
          <Row label="Show Online Status" description="Let advisors see when you're active">
            <Toggle enabled={privacy.showOnlineStatus} onChange={(v) => setPrivacy(p => ({ ...p, showOnlineStatus: v }))} />
          </Row>
          <Row label="Share GPA with Advisors" description="Allow academic advisors to view your GPA">
            <Toggle enabled={privacy.showGpaToAdvisors} onChange={(v) => setPrivacy(p => ({ ...p, showGpaToAdvisors: v }))} />
          </Row>
        </Section>

        {/* Security */}
        <Section title="Security" icon={Shield}>
          <Row label="Password" description="Last changed: never">
            <button className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              Change Password
            </button>
          </Row>
          <Row label="Two-Factor Authentication" description="Add an extra layer of security">
            <button className="rounded-lg border border-blue-200 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-100 transition-colors">
              Enable 2FA
            </button>
          </Row>
          <Row label="Active Sessions" description="Manage devices logged into your account">
            <button className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              View Sessions
            </button>
          </Row>
        </Section>
      </div>

      {/* Save button */}
      <div className="flex justify-end">
        <button
          onClick={save}
          className={cn(
            "flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-black text-white transition-all shadow-lg",
            saved ? "bg-emerald-500 shadow-emerald-200" : "bg-blue-600 hover:bg-blue-700 shadow-blue-200 dark:shadow-blue-900/30"
          )}
        >
          {saved ? <><Check className="h-4 w-4" /> Saved!</> : "Save Settings"}
        </button>
      </div>
    </div>
  )
}
