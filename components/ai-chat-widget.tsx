"use client"

import { useState, useRef, useEffect } from "react"
import { MessageCircle, X, Send, Loader2, Bot, Sparkles, TrendingUp, BookOpen } from "lucide-react"
import { cn } from "@/lib/utils"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSession } from "next-auth/react"

interface Message {
  role: "user" | "assistant"
  content: string
}

const WELCOME_MESSAGE: Message = {
  role: "assistant",
  content: "Hi there! 👋 I'm UniAssist, your personal academic assistant. I have access to your courses, grades, and GPA — ask me anything about your studies!",
}

const SUGGESTIONS = [
  "What's my GPA?",
  "Which course is my weakest?",
  "How many ECTS left to graduate?",
  "Summarize my grades",
]

export function AIChatWidget() {
  const { data: session } = useSession()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 150)
  }, [isOpen])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const sendMessage = async (content: string) => {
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
      if (!res.ok) {
        const err = await res.text()
        throw new Error(err)
      }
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
      const msg = e instanceof Error ? e.message : "Something went wrong."
      setMessages((p) => { const n = [...p]; n[n.length - 1] = { role: "assistant", content: msg }; return n })
    } finally {
      setIsLoading(false)
    }
  }

  const initials = session?.user?.name
    ? session.user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?"

  return (
    <>
      {/* Chat panel */}
      <div className={cn(
        "fixed bottom-20 right-5 z-50 w-[380px] max-w-[calc(100vw-1.5rem)] rounded-2xl shadow-2xl border border-slate-200 bg-white overflow-hidden transition-all duration-300 origin-bottom-right",
        isOpen ? "scale-100 opacity-100 pointer-events-auto" : "scale-90 opacity-0 pointer-events-none"
      )}>

        {/* Header */}
        <div className="bg-gradient-to-r from-[#0f1f35] to-[#1e3a5f] px-4 pt-4 pb-0">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500 shadow-lg shadow-blue-900/40">
                <Bot className="h-4.5 w-4.5 text-white" size={18} />
              </div>
              <div>
                <p className="text-sm font-black text-white">UniAssist AI</p>
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <p className="text-[10px] text-emerald-300 font-medium">Online · Knows your data</p>
                </div>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors rounded-lg p-1 hover:bg-white/10">
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Student profile card */}
          {session?.user && (
            <div className="bg-white/10 rounded-xl p-3 mb-3 border border-white/15 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 text-white font-black text-sm shadow-lg">
                    {initials}
                  </div>
                  <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-400 border-2 border-[#1e3a5f]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">{session.user.name}</p>
                  <p className="text-xs text-blue-300 truncate">{session.user.program?.split(" ")[0]} · {session.user.studentId}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-2.5">
                <div className="flex-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-center border border-white/10">
                  <div className="flex items-center justify-center gap-1">
                    <TrendingUp className="h-3 w-3 text-emerald-400" />
                    <p className="text-xs font-black text-white">GPA</p>
                  </div>
                  <p className="text-[10px] text-blue-300 mt-0.5">Ask me!</p>
                </div>
                <div className="flex-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-center border border-white/10">
                  <div className="flex items-center justify-center gap-1">
                    <BookOpen className="h-3 w-3 text-violet-400" />
                    <p className="text-xs font-black text-white">Courses</p>
                  </div>
                  <p className="text-[10px] text-blue-300 mt-0.5">8 enrolled</p>
                </div>
                <div className="flex-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-center border border-white/10">
                  <div className="flex items-center justify-center gap-1">
                    <Sparkles className="h-3 w-3 text-amber-400" />
                    <p className="text-xs font-black text-white">AI</p>
                  </div>
                  <p className="text-[10px] text-blue-300 mt-0.5">Personalised</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Messages */}
        <ScrollArea className="h-64 bg-slate-50">
          <div className="flex flex-col gap-3 p-4">
            {messages.map((msg, i) => (
              <div key={i} className={cn("flex gap-2", msg.role === "user" ? "justify-end" : "justify-start")}>
                {msg.role === "assistant" && (
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 mt-1">
                    <Bot className="h-3.5 w-3.5 text-white" />
                  </div>
                )}
                <div className={cn(
                  "max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                  msg.role === "user"
                    ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-tr-sm shadow-sm"
                    : "bg-white text-slate-700 rounded-tl-sm shadow-sm border border-slate-100"
                )}>
                  {msg.content ? (
                    <span className="whitespace-pre-wrap">{msg.content}</span>
                  ) : (
                    <span className="flex items-center gap-1 py-0.5">
                      {[0, 150, 300].map((d) => (
                        <span key={d} className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: `${d}ms` }} />
                      ))}
                    </span>
                  )}
                </div>
                {msg.role === "user" && session?.user && (
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 text-white text-[10px] font-black mt-1">
                    {initials}
                  </div>
                )}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>

        {/* Quick suggestions */}
        {messages.length <= 2 && (
          <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                className="rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 transition-colors shadow-sm"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="flex items-center gap-2 px-3 py-3 bg-white border-t border-slate-100">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input) } }}
            placeholder="Ask about your grades, courses..."
            disabled={isLoading}
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-300 focus:bg-white transition-all placeholder:text-slate-400"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={isLoading || !input.trim()}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-blue-200"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Floating button */}
      <button
        onClick={() => setIsOpen((v) => !v)}
        className={cn(
          "fixed bottom-5 right-5 z-50 flex items-center justify-center rounded-2xl shadow-xl transition-all duration-300 hover:scale-105 active:scale-95",
          isOpen
            ? "h-12 w-12 bg-slate-700"
            : "h-14 w-14 bg-gradient-to-br from-blue-600 to-indigo-700 shadow-blue-300"
        )}
        aria-label="Open AI chat"
      >
        {isOpen ? (
          <X className="h-5 w-5 text-white" />
        ) : (
          <>
            <Bot className="h-6 w-6 text-white" />
            <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400 text-[9px] font-black text-white border-2 border-white shadow">
              AI
            </span>
          </>
        )}
      </button>
    </>
  )
}
