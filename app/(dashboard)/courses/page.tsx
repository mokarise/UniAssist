import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { calculateGPA, gradeToLetter, gradeToColor, cn } from "@/lib/utils"
import { BookOpen, Clock, Award, TrendingUp, ChevronRight } from "lucide-react"
import Link from "next/link"

async function getCourses(userId: string) {
  return prisma.grade.findMany({
    where: { userId },
    include: { course: true },
    orderBy: [{ year: "asc" }, { semester: "asc" }],
  })
}

const COURSE_THEMES = [
  { grad: "from-blue-500 to-indigo-600", light: "bg-blue-50", text: "text-blue-700", bar: "bg-blue-500", ring: "ring-blue-200" },
  { grad: "from-emerald-500 to-teal-600", light: "bg-emerald-50", text: "text-emerald-700", bar: "bg-emerald-500", ring: "ring-emerald-200" },
  { grad: "from-violet-500 to-purple-600", light: "bg-violet-50", text: "text-violet-700", bar: "bg-violet-500", ring: "ring-violet-200" },
  { grad: "from-amber-500 to-orange-500", light: "bg-amber-50", text: "text-amber-700", bar: "bg-amber-500", ring: "ring-amber-200" },
  { grad: "from-rose-500 to-pink-600", light: "bg-rose-50", text: "text-rose-700", bar: "bg-rose-500", ring: "ring-rose-200" },
  { grad: "from-cyan-500 to-sky-600", light: "bg-cyan-50", text: "text-cyan-700", bar: "bg-cyan-500", ring: "ring-cyan-200" },
  { grad: "from-indigo-500 to-blue-700", light: "bg-indigo-50", text: "text-indigo-700", bar: "bg-indigo-500", ring: "ring-indigo-200" },
  { grad: "from-teal-500 to-emerald-700", light: "bg-teal-50", text: "text-teal-700", bar: "bg-teal-500", ring: "ring-teal-200" },
]

const PROFESSORS: Record<string, string> = {
  CS101: "Prof. Kowalski", CS102: "Prof. Nowak", CS201: "Prof. Wiśniewska",
  CS202: "Prof. Zając", CS301: "Prof. Malinowski", CS302: "Prof. Dąbrowski",
  CS401: "Prof. Lewandowska", CS402: "Prof. Wróbel",
}

export default async function CoursesPage() {
  const session = await getServerSession(authOptions)
  if (!session) return null

  const grades = await getCourses(session.user.id)
  const gpa = calculateGPA(grades.map((g) => ({ grade: g.grade, ects: g.course.ects })))
  const totalEcts = grades.reduce((sum, g) => sum + g.course.ects, 0)

  const byYear: Record<string, typeof grades> = {}
  for (const g of grades) {
    const key = `${g.year}/${g.year + 1}`
    if (!byYear[key]) byYear[key] = []
    byYear[key].push(g)
  }

  return (
    <div className="p-6 space-y-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f1f35] via-[#1e3a5f] to-[#2a4f7c] p-8 text-white shadow-xl">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 80% 30%, white 0%, transparent 55%)" }} />
        <div className="relative flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="flex-1">
            <p className="text-blue-200 text-sm font-medium">Computer Science (B.Sc.)</p>
            <h1 className="text-3xl font-black mt-1">My Courses</h1>
            <p className="text-blue-200 mt-1">All enrolled courses and academic progress</p>
          </div>
          <div className="flex gap-4">
            {[
              { label: "GPA", value: gpa.toFixed(2), color: "text-emerald-300" },
              { label: "ECTS", value: totalEcts, color: "text-blue-300" },
              { label: "Courses", value: grades.length, color: "text-violet-300" },
            ].map(({ label, value, color }) => (
              <div key={label} className="text-center bg-white/10 rounded-xl px-5 py-3 border border-white/20">
                <p className={`text-2xl font-black ${color}`}>{value}</p>
                <p className="text-xs text-blue-200 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Courses by year */}
      {Object.entries(byYear).map(([year, yearGrades]) => {
        const yearGpa = calculateGPA(yearGrades.map((g) => ({ grade: g.grade, ects: g.course.ects })))
        return (
          <div key={year}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-black text-slate-800">Academic Year {year}</h2>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                  GPA {yearGpa.toFixed(2)}
                </span>
              </div>
              <Link href="/grades" className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800">
                Full transcript <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {yearGrades.map((g, i) => {
                const theme = COURSE_THEMES[grades.indexOf(g) % COURSE_THEMES.length]
                const progress = Math.round((g.grade / 4.0) * 100)
                const letter = gradeToLetter(g.grade)
                const prof = PROFESSORS[g.course.code] ?? "Prof. TBA"

                return (
                  <div key={g.id} className="group rounded-2xl bg-white border border-slate-100 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    {/* Top gradient */}
                    <div className={`relative h-32 bg-gradient-to-br ${theme.grad} flex items-end p-4`}>
                      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 80%, white 0%, transparent 50%)" }} />
                      <div className="absolute top-4 right-4 text-5xl font-black text-white/20 leading-none">{g.course.code.slice(-3)}</div>
                      <div className="relative">
                        <span className={cn(
                          "inline-flex items-center justify-center h-9 w-9 rounded-xl text-sm font-black shadow-lg ring-2",
                          theme.light, theme.text, theme.ring
                        )}>
                          {letter}
                        </span>
                      </div>
                    </div>

                    {/* Body */}
                    <div className="p-4 space-y-3">
                      <div>
                        <p className="font-black text-slate-800 leading-tight">{g.course.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5 font-mono">{g.course.code}</p>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Award className="h-3 w-3" /> {g.course.ects} ECTS
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {g.semester === 1 ? "Winter" : "Summer"} {g.year}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <div className="h-5 w-5 rounded-full bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-500">
                          {prof.split(" ").slice(1).map(n => n[0]).join("")}
                        </div>
                        {prof}
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-400">Grade progress</span>
                          <span className={cn("font-black text-xs", gradeToColor(g.grade))}>{g.grade.toFixed(1)} / 4.0</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div className={`h-full rounded-full ${theme.bar}`} style={{ width: `${progress}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}

      {/* Coming soon */}
      <div className="rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center">
        <div className="flex justify-center mb-3">
          <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center">
            <BookOpen className="h-6 w-6 text-slate-400" />
          </div>
        </div>
        <p className="font-bold text-slate-600">More Features Coming Soon</p>
        <p className="text-sm text-slate-400 mt-1">Course materials, assignments, and discussion forums are planned.</p>
        <div className="flex flex-wrap justify-center gap-2 mt-4">
          {["Course Materials", "Assignments", "Discussion Forum", "Attendance Tracker", "Study Groups"].map((f) => (
            <span key={f} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-500">{f}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
