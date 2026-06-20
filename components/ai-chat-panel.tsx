"use client"

import { useState, useRef, useEffect } from "react"
import { Send, Loader2, Globe, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { useSession } from "next-auth/react"

interface Message {
  role: "user" | "assistant"
  content: string
}

const WELCOME: Message = {
  role: "assistant",
  content: "Hello! 👋\n\nI'm UniAssistant, your AI assistant. How can I help you today?",
}

const SUGGESTIONS = [
  "What's my GPA?",
  "When is my next class?",
  "What's the add/drop deadline?",
]

export function AIChatPanel() {
  const { data: session } = useSession()
  const [messages, setMessages] = useState<Message[]>([WELCOME])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const name = session?.user?.name ?? ""
  const initials = name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const send = async (content: string) => {
    if (!content.trim() || isLoading) return
    setInput("")
    const updated = [...messages, { role: "user" as const, content }]
    setMessages(updated)
    setIsLoading(true)
    setMessages((p) => [...p, { role: "assistant", content: "" }])

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updated }),
      })
      if (!res.ok) throw new Error(await res.text())
      const reader = res.body?.getReader()
      const dec = new TextDecoder()
      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const text = dec.decode(value, { stream: true })
          setMessages((p) => {
            const n = [...p]
            n[n.length - 1] = { ...n[n.length - 1], content: n[n.length - 1].content + text }
            return n
          })
        }
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Error. Please try again."
      setMessages((p) => { const n = [...p]; n[n.length - 1] = { role: "assistant", content: msg }; return n })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <aside
      className="hidden xl:flex flex-col border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
      style={{ width: 320, minWidth: 320, flexShrink: 0 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800" style={{ flexShrink: 0 }}>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md shadow-blue-200/60">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-black text-slate-800 dark:text-slate-100">UniAssistant AI</p>
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-emerald-400" />
              <p className="text-xs text-emerald-600 font-medium">Online 24/7</p>
            </div>
          </div>
        </div>
        <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors text-xl font-light leading-none">
          −
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4" style={{ minHeight: 0 }}>
        <div className="flex flex-col gap-4">
          {messages.map((msg, i) => (
            <div key={i} className={cn("flex gap-2.5", msg.role === "user" ? "justify-end" : "justify-start")}>
              {msg.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 mt-0.5 shadow-sm">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
              )}
              <div className={cn(
                "max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-tr-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-sm"
              )}>
                {msg.content ? (
                  <span className="whitespace-pre-wrap">{msg.content}</span>
                ) : (
                  <span className="flex items-center gap-1 py-0.5">
                    {[0, 150, 300].map((d) => (
                      <span key={d} className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </span>
                )}
              </div>
              {msg.role === "user" && initials && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 text-white text-xs font-black mt-0.5 shadow-sm">
                  {initials}
                </div>
              )}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Quick suggestions */}
      {messages.length <= 2 && (
        <div className="px-4 pb-3 flex flex-col gap-2" style={{ flexShrink: 0 }}>
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:border-blue-200 hover:text-blue-700 transition-colors text-left shadow-sm"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="border-t border-slate-100 dark:border-slate-800 px-4 py-3" style={{ flexShrink: 0 }}>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input) } }}
            placeholder="Ask UniAssistant anything..."
            disabled={isLoading}
            className="flex-1 bg-transparent text-sm outline-none text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
          />
          <button
            onClick={() => send(input)}
            disabled={isLoading || !input.trim()}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          </button>
        </div>
        <div className="flex items-center justify-between mt-2 px-0.5">
          <button className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600">
            <Globe className="h-3 w-3" /> EN
          </button>
          <p className="text-[10px] text-slate-300 flex items-center gap-1">
            Powered by AI <Sparkles className="h-2.5 w-2.5" />
          </p>
        </div>
      </div>
    </aside>
  )
}
