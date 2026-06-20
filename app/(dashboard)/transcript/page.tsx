"use client"

import { useState } from "react"
import { FileText, Download, Clock, CheckCircle, Package, Send, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

const PAST_REQUESTS = [
  { id: "TRQ-2024-001", type: "Official Transcript", purpose: "Job Application", copies: 1, method: "Digital", date: "2024-03-15", status: "Delivered" },
  { id: "TRQ-2023-008", type: "Enrollment Certificate", purpose: "Visa Application", copies: 2, method: "Physical", date: "2023-11-02", status: "Delivered" },
]

const STATUS_STYLE = {
  Delivered:   "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300",
  Processing:  "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
  Pending:     "bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300",
}

export default function TranscriptPage() {
  const [docType, setDocType] = useState("Official Transcript")
  const [purpose, setPurpose] = useState("Employment")
  const [copies, setCopies] = useState(1)
  const [method, setMethod] = useState("Digital")
  const [address, setAddress] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [refId, setRefId] = useState("")

  const submit = () => {
    const id = `TRQ-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`
    setRefId(id)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="w-full max-w-md text-center space-y-6">
          <div className="flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
              <CheckCircle className="h-10 w-10 text-emerald-500" />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100">Request Submitted!</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Your document request has been received and is being processed.</p>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 text-left space-y-3">
            {[
              { label: "Reference ID", value: refId },
              { label: "Document", value: docType },
              { label: "Delivery", value: method },
              { label: "Estimated time", value: method === "Digital" ? "1–2 business days" : "5–7 business days" },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400">{label}</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{value}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setSubmitted(false)}
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              New Request
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-black text-white hover:bg-blue-700 transition-colors">
              <Download className="h-4 w-4" /> Download Receipt
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-7">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100">Transcript Request</h1>
        <p className="text-slate-400 text-sm mt-1">Request official academic documents from the registrar</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Form */}
        <div className="lg:col-span-2 space-y-5">

          {/* Document type */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm p-6">
            <h2 className="font-black text-slate-800 dark:text-slate-100 mb-4">Document Type</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: "Official Transcript", desc: "Complete academic record with grades", icon: FileText },
                { label: "Grade Report", desc: "Current semester grades only", icon: FileText },
                { label: "Enrollment Certificate", desc: "Proof of active enrollment", icon: FileText },
                { label: "Student Certificate", desc: "General student status letter", icon: FileText },
              ].map(({ label, desc, icon: Icon }) => (
                <button
                  key={label}
                  onClick={() => setDocType(label)}
                  className={cn(
                    "flex items-start gap-3 rounded-xl border-2 p-4 text-left transition-all",
                    docType === label
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                      : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                  )}
                >
                  <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", docType === label ? "bg-blue-100 dark:bg-blue-900/40 text-blue-600" : "bg-slate-100 dark:bg-slate-800 text-slate-500")}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className={cn("text-sm font-semibold", docType === label ? "text-blue-700 dark:text-blue-300" : "text-slate-700 dark:text-slate-200")}>{label}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm p-6 space-y-5">
            <h2 className="font-black text-slate-800 dark:text-slate-100">Request Details</h2>

            {/* Purpose */}
            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide block mb-2">Purpose</label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-blue-400"
              >
                {["Employment", "Further Education", "Visa Application", "Scholarship", "Personal Use", "Other"].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* Copies */}
            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide block mb-2">Number of Copies</label>
              <div className="flex items-center gap-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => setCopies(n)}
                    className={cn(
                      "h-10 w-10 rounded-xl border-2 text-sm font-black transition-all",
                      copies === n ? "border-blue-500 bg-blue-500 text-white" : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-300"
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Delivery */}
            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide block mb-2">Delivery Method</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "Digital", desc: "PDF via email, 1–2 days", icon: Download },
                  { value: "Physical", desc: "Postal mail, 5–7 days", icon: Package },
                ].map(({ value, desc, icon: Icon }) => (
                  <button
                    key={value}
                    onClick={() => setMethod(value)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-all",
                      method === value ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "border-slate-200 dark:border-slate-700 hover:border-slate-300"
                    )}
                  >
                    <Icon className={cn("h-5 w-5", method === value ? "text-blue-600" : "text-slate-400")} />
                    <div>
                      <p className={cn("text-sm font-bold", method === value ? "text-blue-700 dark:text-blue-300" : "text-slate-700 dark:text-slate-200")}>{value}</p>
                      <p className="text-xs text-slate-400">{desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Mailing address */}
            {method === "Physical" && (
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide block mb-2">Mailing Address</label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, City, Postal Code, Country"
                  rows={3}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-blue-400 placeholder:text-slate-400 resize-none"
                />
              </div>
            )}
          </div>

          {/* Submit */}
          <button
            onClick={submit}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 text-sm font-black text-white hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-200 dark:shadow-blue-900/30"
          >
            <Send className="h-4 w-4" /> Submit Request
          </button>
        </div>

        {/* Right panel */}
        <div className="space-y-5">
          {/* Summary */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm p-5">
            <h3 className="font-black text-slate-800 dark:text-slate-100 text-sm mb-4">Request Summary</h3>
            <div className="space-y-3">
              {[
                { label: "Document", value: docType },
                { label: "Purpose", value: purpose },
                { label: "Copies", value: copies },
                { label: "Delivery", value: method },
                { label: "Fee", value: method === "Digital" ? "Free" : `${copies * 10} PLN` },
                { label: "Est. time", value: method === "Digital" ? "1–2 days" : "5–7 days" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">{label}</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{value}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-400">Requests are processed by the Academic Registrar office (Building A, Room 110).</p>
            </div>
          </div>

          {/* Past requests */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-black text-slate-800 dark:text-slate-100 text-sm">Past Requests</h3>
            </div>
            <div className="divide-y divide-slate-50 dark:divide-slate-800">
              {PAST_REQUESTS.map((r) => (
                <div key={r.id} className="px-5 py-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{r.type}</p>
                    <span className={cn("text-[10px] font-bold rounded-full px-2 py-0.5", STATUS_STYLE[r.status as keyof typeof STATUS_STYLE])}>
                      {r.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
                    <Clock className="h-3 w-3" /> {r.date} · {r.method} · {r.copies} copy
                  </p>
                  <p className="text-[10px] text-slate-300 dark:text-slate-600 mt-0.5 font-mono">{r.id}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
