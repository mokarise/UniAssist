"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Pencil, X, Loader2, Check, User, Mail, Phone, Globe } from "lucide-react"
import { cn } from "@/lib/utils"

interface Props {
  name: string
  email: string
}

export function ProfileEditDialog({ name: initialName, email: initialEmail }: Props) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(initialName)
  const [email, setEmail] = useState(initialEmail)
  const [phone, setPhone] = useState("")
  const [language, setLanguage] = useState("English")
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const router = useRouter()

  const save = async () => {
    if (!name.trim() || !email.trim()) return
    setSaving(true)
    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      })
      if (res.ok) {
        setSaved(true)
        setTimeout(() => {
          setSaved(false)
          setOpen(false)
          router.refresh()
        }, 1200)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm"
      >
        <Pencil className="h-4 w-4" /> Edit Profile
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />

          {/* Dialog */}
          <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">Edit Profile</h2>
                <p className="text-xs text-slate-400 mt-0.5">Update your personal information</p>
              </div>
              <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <div className="px-6 py-5 space-y-4">
              {[
                { label: "Full Name", value: name, onChange: setName, icon: User, type: "text", placeholder: "Your full name" },
                { label: "Email Address", value: email, onChange: setEmail, icon: Mail, type: "email", placeholder: "your@email.com" },
                { label: "Phone Number", value: phone, onChange: setPhone, icon: Phone, type: "tel", placeholder: "+48 000 000 000" },
              ].map(({ label, value, onChange, icon: Icon, type, placeholder }) => (
                <div key={label}>
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5 block">{label}</label>
                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 focus-within:border-blue-400 transition-colors">
                    <Icon className="h-4 w-4 text-slate-400 shrink-0" />
                    <input
                      type={type}
                      value={value}
                      onChange={(e) => onChange(e.target.value)}
                      placeholder={placeholder}
                      className="flex-1 bg-transparent text-sm text-slate-700 dark:text-slate-200 outline-none placeholder:text-slate-400"
                    />
                  </div>
                </div>
              ))}

              {/* Language */}
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5 block">Language</label>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5">
                  <Globe className="h-4 w-4 text-slate-400 shrink-0" />
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="flex-1 bg-transparent text-sm text-slate-700 dark:text-slate-200 outline-none"
                  >
                    {["English", "Polish", "French", "German", "Spanish"].map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 px-6 pb-5">
              <button
                onClick={() => setOpen(false)}
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={save}
                disabled={saving || saved}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-black text-white transition-all",
                  saved ? "bg-emerald-500" : "bg-blue-600 hover:bg-blue-700",
                  (saving || saved) && "cursor-not-allowed"
                )}
              >
                {saving ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
                ) : saved ? (
                  <><Check className="h-4 w-4" /> Saved!</>
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
