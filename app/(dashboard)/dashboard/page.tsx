import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { calculateGPA, gradeToLetter } from "@/lib/utils"
import { Bell, ChevronRight, Sparkles, BarChart2, Leaf, Database, PenLine, BookOpen, Clock, Layers } from "lucide-react"
import { formatDistanceToNow } from "@/lib/date-utils"
import Link from "next/link"

async function getData(userId: string) {
  const [grades, announcements] = await Promise.all([
    prisma.grade.findMany({ where: { userId }, include: { course: true } }),
    prisma.announcement.findMany({ orderBy: { createdAt: "desc" }, take: 3 }),
  ])
  const gpa = calculateGPA(grades.map((g) => ({ grade: g.grade, ects: g.course.ects })))
  const totalEcts = grades.reduce((sum, g) => sum + g.course.ects, 0)
  return { grades, announcements, gpa, totalEcts }
}

const AI_CHIPS = [
  { label: "Summarize my deadlines", icon: Clock },
  { label: "Explain GPA calculation", icon: BarChart2 },
  { label: "Find scholarship info", icon: Layers },
  { label: "University policies", icon: BookOpen },
]

const EVENTS = [
  { month: "APR", day: "10", title: "Career Fair", time: "10:00 AM – 2:00 PM", location: "University Center", icon: "🎯" },
  { month: "APR", day: "12", title: "FIN 201 Midterm", time: "9:00 AM – 11:00 AM", location: "Room 301", icon: "📝" },
  { month: "APR", day: "15", title: "Advising Appointment", time: "1:30 PM – 2:00 PM", location: "Online Meeting", icon: "🧑‍💼" },
]

// Course-specific icons & colors
const COURSE_STYLE: Record<string, { icon: React.ElementType; iconBg: string; iconColor: string; photo: string }> = {
  CS101: { icon: BarChart2, iconBg: "bg-blue-600", iconColor: "text-white", photo: "https://picsum.photos/seed/cs101/400/200" },
  CS102: { icon: Leaf, iconBg: "bg-emerald-500", iconColor: "text-white", photo: "https://picsum.photos/seed/cs102/400/200" },
  CS201: { icon: Database, iconBg: "bg-violet-600", iconColor: "text-white", photo: "https://picsum.photos/seed/cs201/400/200" },
  CS202: { icon: PenLine, iconBg: "bg-amber-500", iconColor: "text-white", photo: "https://picsum.photos/seed/cs202/400/200" },
  CS301: { icon: BarChart2, iconBg: "bg-blue-600", iconColor: "text-white", photo: "https://picsum.photos/seed/cs301/400/200" },
  CS302: { icon: Leaf, iconBg: "bg-teal-500", iconColor: "text-white", photo: "https://picsum.photos/seed/cs302/400/200" },
  CS401: { icon: Database, iconBg: "bg-rose-500", iconColor: "text-white", photo: "https://picsum.photos/seed/cs401/400/200" },
  CS402: { icon: PenLine, iconBg: "bg-indigo-600", iconColor: "text-white", photo: "https://picsum.photos/seed/cs402/400/200" },
}

const PROFESSORS: Record<string, string> = {
  CS101: "Prof. Kowalski", CS102: "Prof. Nowak", CS201: "Prof. Wiśniewska",
  CS202: "Prof. Zając", CS301: "Prof. Malinowski", CS302: "Prof. Dąbrowski",
  CS401: "Prof. Lewandowska", CS402: "Prof. Wróbel",
}

const BAR_COLORS = [
  "bg-blue-500", "bg-emerald-500", "bg-violet-500", "bg-amber-500",
  "bg-rose-500", "bg-teal-500", "bg-indigo-500", "bg-cyan-500",
]

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session) return null
  const { grades, announcements, gpa, totalEcts } = await getData(session.user.id)
  const firstName = session.user.name.split(" ")[0]

  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  return (
    <div className="p-6 space-y-7">

      {/* Greeting */}
      <div>
        <h1 className="text-3xl font-black text-slate-800">
          {greeting}, {firstName}! 👋
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </p>

        {/* AI quick chips */}
        <div className="flex flex-wrap items-center gap-2 mt-4">
          <div className="flex items-center gap-1.5 text-sm text-slate-500 mr-1">
            <Sparkles className="h-4 w-4 text-blue-500" />
            <span className="font-semibold">Ask UniAssistant or try these</span>
          </div>
          {AI_CHIPS.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 transition-all shadow-sm"
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* My Courses */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-slate-800">My Courses</h2>
          <Link href="/courses" className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800">
            View All Courses <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {grades.slice(0, 4).map((g, i) => {
            const style = COURSE_STYLE[g.course.code] ?? {
              icon: BookOpen, iconBg: "bg-slate-500", iconColor: "text-white",
              photo: `https://picsum.photos/seed/${g.course.code}/400/200`
            }
            const Icon = style.icon
            const progress = Math.round((g.grade / 4.0) * 100)
            const letter = gradeToLetter(g.grade)
            const prof = PROFESSORS[g.course.code] ?? "Prof. TBA"
            const barColor = BAR_COLORS[i % BAR_COLORS.length]

            return (
              <div key={g.id} className="group rounded-2xl bg-white border border-slate-100 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer">
                {/* Photo area */}
                <div className="relative h-40 overflow-hidden bg-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={style.photo}
                    alt={g.course.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Icon badge */}
                  <div className={`absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center rounded-xl ${style.iconBg} shadow-lg`}>
                    <Icon className={`h-4.5 w-4.5 ${style.iconColor}`} size={18} />
                  </div>
                </div>

                {/* Card body */}
                <div className="p-4 space-y-2">
                  <div>
                    <p className="font-black text-slate-800">{g.course.code}</p>
                    <p className="text-sm text-slate-500 leading-tight">{g.course.name}</p>
                  </div>
                  <p className="text-xs text-slate-400">{prof}</p>
                  <div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden mt-1">
                      <div className={`h-full rounded-full ${barColor} transition-all`} style={{ width: `${progress}%` }} />
                    </div>
                    <div className="flex justify-between items-center mt-1.5">
                      <span className="text-xs text-slate-400">Grade: <span className="font-bold text-slate-600">{letter}</span></span>
                      <span className="text-xs font-bold text-slate-600">{progress}%</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Events + Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Upcoming Events */}
        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-500" />
              <h2 className="font-black text-slate-800">Upcoming Events</h2>
            </div>
            <button className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800">
              View Calendar <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="divide-y divide-slate-50">
            {EVENTS.map((ev) => (
              <div key={ev.title} className="flex items-start gap-4 px-5 py-4 hover:bg-slate-50/70 transition-colors">
                <div className="text-center w-10 shrink-0">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{ev.month}</p>
                  <p className="text-2xl font-black text-slate-800 leading-none">{ev.day}</p>
                </div>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm mt-0.5">
                  {ev.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700">{ev.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{ev.time} · {ev.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Announcements */}
        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-amber-500" />
              <h2 className="font-black text-slate-800">Announcements</h2>
            </div>
            <button className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800">
              View All <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="divide-y divide-slate-50">
            {announcements.map((ann, i) => (
              <div key={ann.id} className="flex items-start gap-4 px-5 py-4 hover:bg-slate-50/70 transition-colors">
                <div className={`h-2.5 w-2.5 rounded-full mt-1.5 shrink-0 ${i === 0 ? "bg-amber-400" : i === 1 ? "bg-blue-400" : "bg-slate-300"}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700">{ann.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{ann.content}</p>
                </div>
                <p className="text-xs text-slate-400 shrink-0 mt-0.5 whitespace-nowrap">{formatDistanceToNow(ann.createdAt)}</p>
              </div>
            ))}
          </div>
          <div className="px-5 py-3 border-t border-slate-50 bg-slate-50/50">
            <button className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800">
              View All Announcements <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

    </div>
  )
}
