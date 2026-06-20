"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Calendar, Clock, MapPin, BookOpen, GraduationCap, Bell } from "lucide-react"
import { cn } from "@/lib/utils"

const EVENTS: {
  date: string // YYYY-MM-DD
  title: string
  time: string
  location: string
  type: "exam" | "deadline" | "event" | "class"
}[] = [
  { date: "2026-06-10", title: "Career Fair", time: "10:00 AM – 2:00 PM", location: "University Center", type: "event" },
  { date: "2026-06-12", title: "CS301 Midterm Exam", time: "9:00 AM – 11:00 AM", location: "Room 301", type: "exam" },
  { date: "2026-06-15", title: "Advising Appointment", time: "1:30 PM – 2:00 PM", location: "Online Meeting", type: "event" },
  { date: "2026-06-18", title: "Assignment 3 Deadline", time: "11:59 PM", location: "Online Portal", type: "deadline" },
  { date: "2026-06-19", title: "Scholarship Application Due", time: "11:59 PM", location: "Online Portal", type: "deadline" },
  { date: "2026-06-22", title: "CS402 Project Presentation", time: "2:00 PM – 4:00 PM", location: "Lecture Hall B", type: "class" },
  { date: "2026-06-25", title: "Library Workshop: Research Methods", time: "3:00 PM – 5:00 PM", location: "Main Library", type: "event" },
  { date: "2026-06-27", title: "Summer Exam Session Begins", time: "All Day", location: "Various Rooms", type: "exam" },
]

const TYPE_STYLE = {
  exam:     { dot: "bg-rose-500",   badge: "bg-rose-50 text-rose-700 border-rose-200",   icon: GraduationCap, label: "Exam" },
  deadline: { dot: "bg-amber-500",  badge: "bg-amber-50 text-amber-700 border-amber-200", icon: Bell,           label: "Deadline" },
  event:    { dot: "bg-blue-500",   badge: "bg-blue-50 text-blue-700 border-blue-200",    icon: Calendar,       label: "Event" },
  class:    { dot: "bg-violet-500", badge: "bg-violet-50 text-violet-700 border-violet-200", icon: BookOpen,    label: "Class" },
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"]

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

function toDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

export default function CalendarPage() {
  const today = new Date()
  const [current, setCurrent] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [selected, setSelected] = useState<Date>(today)

  const year = current.getFullYear()
  const month = current.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const daysInPrev = new Date(year, month, 0).getDate()

  // Build calendar grid (6 rows × 7 cols)
  const cells: { date: Date; inMonth: boolean }[] = []
  for (let i = firstDay - 1; i >= 0; i--) cells.push({ date: new Date(year, month - 1, daysInPrev - i), inMonth: false })
  for (let d = 1; d <= daysInMonth; d++) cells.push({ date: new Date(year, month, d), inMonth: true })
  while (cells.length < 42) {
    const last = cells[cells.length - 1].date
    cells.push({ date: new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1), inMonth: false })
  }

  const eventsOnDate = (date: Date) => EVENTS.filter((e) => e.date === toDateStr(date))
  const selectedEvents = eventsOnDate(selected)

  const upcomingEvents = EVENTS
    .filter((e) => e.date >= toDateStr(today))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5)

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-800">Calendar</h1>
        <p className="text-slate-400 text-sm mt-1">
          {today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Left — Calendar grid */}
        <div className="xl:col-span-2 rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
          {/* Month nav */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="text-lg font-black text-slate-800">{MONTHS[month]} {year}</h2>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrent(new Date(year, month - 1, 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 transition-colors"
              >
                <ChevronLeft className="h-4 w-4 text-slate-600" />
              </button>
              <button
                onClick={() => { setCurrent(new Date(today.getFullYear(), today.getMonth(), 1)); setSelected(today) }}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 transition-colors"
              >
                Today
              </button>
              <button
                onClick={() => setCurrent(new Date(year, month + 1, 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 transition-colors"
              >
                <ChevronRight className="h-4 w-4 text-slate-600" />
              </button>
            </div>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 border-b border-slate-100">
            {DAYS.map((d) => (
              <div key={d} className="py-2.5 text-center text-xs font-bold text-slate-400 uppercase tracking-wide">
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7">
            {cells.map(({ date, inMonth }, idx) => {
              const isToday = isSameDay(date, today)
              const isSelected = isSameDay(date, selected)
              const events = eventsOnDate(date)
              return (
                <button
                  key={idx}
                  onClick={() => setSelected(date)}
                  className={cn(
                    "relative min-h-[72px] p-2 text-left border-b border-r border-slate-50 transition-colors",
                    inMonth ? "bg-white hover:bg-slate-50" : "bg-slate-50/40",
                    isSelected && "bg-blue-50 hover:bg-blue-50",
                  )}
                >
                  <span className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold",
                    !inMonth && "text-slate-300",
                    inMonth && !isToday && !isSelected && "text-slate-700",
                    isToday && !isSelected && "bg-blue-600 text-white",
                    isSelected && !isToday && "bg-blue-600 text-white",
                    isSelected && isToday && "bg-blue-600 text-white",
                  )}>
                    {date.getDate()}
                  </span>
                  {/* Event dots */}
                  <div className="flex flex-wrap gap-0.5 mt-1">
                    {events.slice(0, 3).map((e, i) => (
                      <span
                        key={i}
                        className={cn("h-1.5 w-1.5 rounded-full shrink-0", TYPE_STYLE[e.type].dot)}
                      />
                    ))}
                    {events.length > 3 && (
                      <span className="text-[9px] text-slate-400 font-bold">+{events.length - 3}</span>
                    )}
                  </div>
                  {/* First event label on larger cells */}
                  {events[0] && inMonth && (
                    <p className="mt-1 text-[10px] leading-tight text-slate-500 line-clamp-1 hidden sm:block">
                      {events[0].title}
                    </p>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-5">

          {/* Selected day events */}
          <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-black text-slate-800 text-sm">
                {selected.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{selectedEvents.length} event{selectedEvents.length !== 1 ? "s" : ""}</p>
            </div>
            {selectedEvents.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <Calendar className="h-8 w-8 text-slate-200 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No events this day</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {selectedEvents.map((ev, i) => {
                  const style = TYPE_STYLE[ev.type]
                  const Icon = style.icon
                  return (
                    <div key={i} className="flex items-start gap-3 px-5 py-3.5">
                      <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border", style.badge)}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-700 leading-tight">{ev.title}</p>
                        <div className="flex flex-wrap gap-x-3 mt-1">
                          <span className="flex items-center gap-1 text-xs text-slate-400">
                            <Clock className="h-3 w-3" />{ev.time}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-slate-400">
                            <MapPin className="h-3 w-3" />{ev.location}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Upcoming events */}
          <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-black text-slate-800 text-sm">Upcoming Events</h3>
            </div>
            <div className="divide-y divide-slate-50">
              {upcomingEvents.map((ev, i) => {
                const d = new Date(ev.date + "T00:00:00")
                const style = TYPE_STYLE[ev.type]
                return (
                  <button
                    key={i}
                    onClick={() => { setSelected(d); setCurrent(new Date(d.getFullYear(), d.getMonth(), 1)) }}
                    className="w-full flex items-start gap-3 px-5 py-3.5 hover:bg-slate-50 transition-colors text-left"
                  >
                    <div className="text-center w-8 shrink-0">
                      <p className="text-[9px] font-bold text-slate-400 uppercase">
                        {d.toLocaleDateString("en-US", { month: "short" })}
                      </p>
                      <p className="text-lg font-black text-slate-800 leading-none">{d.getDate()}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-700 leading-tight truncate">{ev.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={cn("text-[10px] font-bold rounded-full px-2 py-0.5 border", style.badge)}>
                          {style.label}
                        </span>
                        <span className="text-[10px] text-slate-400">{ev.time}</span>
                      </div>
                    </div>
                    <div className={cn("h-2 w-2 rounded-full mt-2 shrink-0", style.dot)} />
                  </button>
                )
              })}
            </div>
          </div>

          {/* Legend */}
          <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4">
            <p className="text-xs font-bold text-slate-500 mb-3">Legend</p>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(TYPE_STYLE).map(([type, style]) => {
                const Icon = style.icon
                return (
                  <div key={type} className="flex items-center gap-2">
                    <span className={cn("h-2.5 w-2.5 rounded-full shrink-0", style.dot)} />
                    <span className="text-xs text-slate-600 capitalize">{style.label}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
