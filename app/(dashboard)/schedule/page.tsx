import { Clock, MapPin, BookOpen, FlaskConical, Dumbbell } from "lucide-react"
import { cn } from "@/lib/utils"

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

interface ClassEntry {
  code: string
  name: string
  days: string[]
  startHour: number   // e.g. 8.0 for 08:00, 10.5 for 10:30
  endHour: number
  room: string
  professor: string
  type: "Lecture" | "Lab" | "Exercise"
  color: string
}

const CLASSES: ClassEntry[] = [
  {
    code: "CS301", name: "Data Structures & Algorithms",
    days: ["Monday", "Wednesday"], startHour: 8, endHour: 9.5,
    room: "Room A101", professor: "Prof. Malinowski", type: "Lecture",
    color: "bg-blue-100 border-blue-300 text-blue-800",
  },
  {
    code: "CS301", name: "Data Structures (Exercise)",
    days: ["Friday"], startHour: 9, endHour: 10,
    room: "Room A101", professor: "Prof. Malinowski", type: "Exercise",
    color: "bg-blue-50 border-blue-200 text-blue-700",
  },
  {
    code: "CS302", name: "Computer Networks",
    days: ["Tuesday", "Thursday"], startHour: 10, endHour: 11.5,
    room: "Room B204", professor: "Prof. Dąbrowski", type: "Lecture",
    color: "bg-emerald-100 border-emerald-300 text-emerald-800",
  },
  {
    code: "CS302", name: "Computer Networks (Lab)",
    days: ["Thursday"], startHour: 13, endHour: 14,
    room: "Lab B101", professor: "Prof. Dąbrowski", type: "Lab",
    color: "bg-emerald-50 border-emerald-200 text-emerald-700",
  },
  {
    code: "CS401", name: "Software Engineering",
    days: ["Monday"], startHour: 12, endHour: 13.5,
    room: "Lab C205", professor: "Prof. Lewandowska", type: "Lab",
    color: "bg-violet-100 border-violet-300 text-violet-800",
  },
  {
    code: "CS402", name: "Machine Learning",
    days: ["Wednesday", "Friday"], startHour: 14, endHour: 15.5,
    room: "Room D302", professor: "Prof. Wróbel", type: "Lecture",
    color: "bg-amber-100 border-amber-300 text-amber-800",
  },
]

const TYPE_ICON = {
  Lecture:  BookOpen,
  Lab:      FlaskConical,
  Exercise: Dumbbell,
}

// Hours to display: 8 – 16
const START = 8
const END = 16
const TOTAL_HOURS = END - START
const ROW_HEIGHT = 64 // px per hour

function hourToPixels(h: number) {
  return (h - START) * ROW_HEIGHT
}

const TYPE_BADGE: Record<string, string> = {
  Lecture:  "bg-white/60 text-inherit",
  Lab:      "bg-white/60 text-inherit",
  Exercise: "bg-white/60 text-inherit",
}

export default function SchedulePage() {
  const today = new Date().getDay() // 0=Sun,1=Mon,...
  const todayName = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][today]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-800">Schedule</h1>
        <p className="text-slate-400 text-sm mt-1">Current semester — Spring 2026</p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {CLASSES.filter((c, i, arr) => arr.findIndex((x) => x.code === c.code && x.type === c.type) === i).map((c) => {
          const Icon = TYPE_ICON[c.type]
          return (
            <div key={c.code + c.type} className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold", c.color)}>
              <Icon className="h-3 w-3" />
              {c.code} · {c.type}
            </div>
          )
        })}
      </div>

      {/* Timetable */}
      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-auto">
        <div className="min-w-[700px]">
          {/* Day headers */}
          <div className="grid border-b border-slate-100" style={{ gridTemplateColumns: "56px repeat(5, 1fr)" }}>
            <div className="border-r border-slate-100" />
            {DAYS.map((day) => (
              <div
                key={day}
                className={cn(
                  "py-3 text-center text-sm font-black border-r border-slate-100 last:border-r-0",
                  day === todayName ? "text-blue-600 bg-blue-50" : "text-slate-600"
                )}
              >
                {day}
                {day === todayName && (
                  <span className="ml-1.5 inline-flex h-1.5 w-1.5 rounded-full bg-blue-500 align-middle" />
                )}
              </div>
            ))}
          </div>

          {/* Time rows + event grid */}
          <div className="relative flex" style={{ height: TOTAL_HOURS * ROW_HEIGHT }}>
            {/* Hour labels */}
            <div className="shrink-0 border-r border-slate-100" style={{ width: 56 }}>
              {Array.from({ length: TOTAL_HOURS + 1 }, (_, i) => START + i).map((h) => (
                <div
                  key={h}
                  className="absolute flex items-start justify-end pr-2 pt-0.5"
                  style={{ top: (h - START) * ROW_HEIGHT, width: 56, height: ROW_HEIGHT }}
                >
                  <span className="text-[10px] font-bold text-slate-400">
                    {String(h).padStart(2, "0")}:00
                  </span>
                </div>
              ))}
            </div>

            {/* Day columns */}
            {DAYS.map((day) => (
              <div
                key={day}
                className={cn("flex-1 relative border-r last:border-r-0 border-slate-100", day === todayName && "bg-blue-50/30")}
              >
                {/* Hour grid lines */}
                {Array.from({ length: TOTAL_HOURS }, (_, i) => (
                  <div
                    key={i}
                    className="absolute w-full border-b border-slate-100/80"
                    style={{ top: i * ROW_HEIGHT }}
                  />
                ))}

                {/* Class blocks */}
                {CLASSES.filter((c) => c.days.includes(day)).map((c, i) => {
                  const top = hourToPixels(c.startHour)
                  const height = (c.endHour - c.startHour) * ROW_HEIGHT
                  const Icon = TYPE_ICON[c.type]
                  return (
                    <div
                      key={i}
                      className={cn(
                        "absolute left-1 right-1 rounded-xl border-l-4 p-2 overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer",
                        c.color
                      )}
                      style={{ top: top + 2, height: height - 4 }}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <p className="text-xs font-black leading-tight truncate">{c.name}</p>
                        <Icon className="h-3 w-3 shrink-0 mt-0.5 opacity-70" />
                      </div>
                      {height >= 60 && (
                        <div className="mt-1 space-y-0.5">
                          <div className="flex items-center gap-1 text-[10px] opacity-80">
                            <Clock className="h-2.5 w-2.5" />
                            {String(Math.floor(c.startHour)).padStart(2,"0")}:{c.startHour % 1 ? "30" : "00"} – {String(Math.floor(c.endHour)).padStart(2,"0")}:{c.endHour % 1 ? "30" : "00"}
                          </div>
                          <div className="flex items-center gap-1 text-[10px] opacity-80">
                            <MapPin className="h-2.5 w-2.5" />
                            {c.room}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* List view */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {CLASSES.filter((c, i, arr) => arr.findIndex((x) => x.code === c.code && x.type === c.type) === i).map((c, i) => {
          const Icon = TYPE_ICON[c.type]
          const allSlots = CLASSES.filter((x) => x.code === c.code && x.type === c.type)
          return (
            <div key={i} className={cn("rounded-2xl border p-4 shadow-sm", c.color)}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <p className="font-black text-sm">{c.code}</p>
                  <p className="text-xs opacity-80 font-medium leading-tight mt-0.5">{c.name.replace(/ \(.*\)/, "")}</p>
                </div>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/50">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="space-y-1.5">
                {allSlots.map((s, j) => (
                  <div key={j} className="rounded-lg bg-white/40 px-3 py-2 text-xs space-y-0.5">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <Clock className="h-3 w-3" />
                      {s.days.join(", ")} · {String(Math.floor(s.startHour)).padStart(2,"0")}:{s.startHour%1?"30":"00"} – {String(Math.floor(s.endHour)).padStart(2,"0")}:{s.endHour%1?"30":"00"}
                    </div>
                    <div className="flex items-center gap-1.5 opacity-80">
                      <MapPin className="h-3 w-3" />
                      {s.room}
                    </div>
                  </div>
                ))}
                <p className="text-[11px] opacity-70 pt-0.5">{c.professor}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
