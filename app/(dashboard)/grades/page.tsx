import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { calculateGPA, gradeToLetter, gradeToColor, cn } from "@/lib/utils"
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow, TableFooter,
} from "@/components/ui/table"
import { TrendingUp, Award, BookOpen, Star } from "lucide-react"

async function getGrades(userId: string) {
  return prisma.grade.findMany({
    where: { userId },
    include: { course: true },
    orderBy: [{ year: "asc" }, { semester: "asc" }],
  })
}

function GradePill({ grade }: { grade: number }) {
  const letter = gradeToLetter(grade)
  const isA = grade >= 3.7
  const isB = grade >= 3.0
  const isC = grade >= 2.0
  return (
    <span className={cn(
      "inline-flex items-center justify-center w-10 h-10 rounded-xl text-sm font-black shadow-sm",
      isA ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200" :
      isB ? "bg-blue-100 text-blue-700 ring-1 ring-blue-200" :
      isC ? "bg-amber-100 text-amber-700 ring-1 ring-amber-200" :
            "bg-red-100 text-red-700 ring-1 ring-red-200"
    )}>
      {letter}
    </span>
  )
}

export default async function GradesPage() {
  const session = await getServerSession(authOptions)
  if (!session) return null

  const grades = await getGrades(session.user.id)
  const gpa = calculateGPA(grades.map((g) => ({ grade: g.grade, ects: g.course.ects })))
  const totalEcts = grades.reduce((sum, g) => sum + g.course.ects, 0)
  const highestGrade = grades.length ? Math.max(...grades.map((g) => g.grade)) : 0
  const passingGrades = grades.filter((g) => g.grade >= 2.0).length

  const byYear: Record<string, typeof grades> = {}
  for (const g of grades) {
    const key = `${g.year}/${g.year + 1}`
    if (!byYear[key]) byYear[key] = []
    byYear[key].push(g)
  }

  return (
    <main className="flex-1 space-y-6 p-6 lg:p-8">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1e3a5f] via-[#2a4f7c] to-[#1a5276] p-8 text-white shadow-xl">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 80% 50%, white 0%, transparent 55%)" }} />
        <div className="relative">
          <p className="text-blue-200 text-sm font-medium">{session.user.name} · {session.user.program}</p>
          <h1 className="text-3xl font-black mt-1">Academic Transcript</h1>
          <p className="text-blue-200 mt-1">Full grade history and GPA breakdown</p>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: "Cumulative GPA", value: gpa.toFixed(2), sub: "weighted by ECTS", icon: TrendingUp,
            gradient: "from-emerald-500 to-teal-500", bg: "bg-emerald-50", ic: "text-emerald-600" },
          { label: "ECTS Earned", value: totalEcts.toString(), sub: `${grades.length} courses`, icon: BookOpen,
            gradient: "from-blue-500 to-indigo-500", bg: "bg-blue-50", ic: "text-blue-600" },
          { label: "Best Grade", value: gradeToLetter(highestGrade), sub: `${highestGrade.toFixed(1)} points`, icon: Star,
            gradient: "from-amber-500 to-orange-500", bg: "bg-amber-50", ic: "text-amber-600" },
          { label: "Passed", value: `${passingGrades}/${grades.length}`, sub: "courses passed", icon: Award,
            gradient: "from-violet-500 to-purple-500", bg: "bg-violet-50", ic: "text-violet-600" },
        ].map(({ label, value, sub, icon: Icon, gradient, bg, ic }) => (
          <div key={label} className="relative overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-100 hover:shadow-md transition-all">
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gradient}`} />
            <div className="p-5 flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
                <p className="text-3xl font-black text-slate-800 mt-1">{value}</p>
                <p className="text-xs text-slate-400 mt-0.5">{sub}</p>
              </div>
              <div className={`rounded-xl p-2.5 ${bg}`}>
                <Icon className={`h-5 w-5 ${ic}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Grade tables by year */}
      {Object.entries(byYear).map(([year, yearGrades]) => {
        const yearGpa = calculateGPA(yearGrades.map((g) => ({ grade: g.grade, ects: g.course.ects })))
        const yearEcts = yearGrades.reduce((sum, g) => sum + g.course.ects, 0)

        return (
          <div key={year} className="rounded-2xl bg-white shadow-sm border border-slate-100 overflow-hidden">
            {/* Year header */}
            <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-100">
              <div>
                <h2 className="font-black text-slate-800 text-lg">Academic Year {year}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{yearGrades.length} courses · {yearEcts} ECTS</p>
              </div>
              <div className="text-right">
                <p className={cn("text-2xl font-black", gradeToColor(yearGpa))}>{yearGpa.toFixed(2)}</p>
                <p className="text-xs text-slate-400">year GPA</p>
              </div>
            </div>

            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6 text-xs uppercase tracking-wider font-semibold text-slate-400">Course</TableHead>
                  <TableHead className="text-xs uppercase tracking-wider font-semibold text-slate-400">Code</TableHead>
                  <TableHead className="text-center text-xs uppercase tracking-wider font-semibold text-slate-400">Semester</TableHead>
                  <TableHead className="text-center text-xs uppercase tracking-wider font-semibold text-slate-400">ECTS</TableHead>
                  <TableHead className="text-center text-xs uppercase tracking-wider font-semibold text-slate-400">Grade</TableHead>
                  <TableHead className="text-center pr-6 text-xs uppercase tracking-wider font-semibold text-slate-400">Points</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {yearGrades.map((g) => (
                  <TableRow key={g.id} className="hover:bg-slate-50/60 border-slate-50">
                    <TableCell className="pl-6">
                      <p className="font-semibold text-slate-700 text-sm">{g.course.name}</p>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-mono bg-slate-100 text-slate-500 rounded px-2 py-0.5">{g.course.code}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="text-xs font-medium text-slate-500 bg-slate-100 rounded-full px-2.5 py-1">
                        {g.semester === 1 ? "Winter" : "Summer"}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="text-sm font-bold text-slate-600">{g.course.ects}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <GradePill grade={g.grade} />
                    </TableCell>
                    <TableCell className="text-center pr-6">
                      <span className={cn("text-lg font-black", gradeToColor(g.grade))}>{g.grade.toFixed(1)}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow className="bg-slate-50/80">
                  <TableCell className="pl-6 font-bold text-slate-700" colSpan={3}>Year Total</TableCell>
                  <TableCell className="text-center font-black text-slate-700">{yearEcts}</TableCell>
                  <TableCell className="text-center"><GradePill grade={yearGpa} /></TableCell>
                  <TableCell className="text-center pr-6">
                    <span className={cn("text-lg font-black", gradeToColor(yearGpa))}>{yearGpa.toFixed(2)}</span>
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        )
      })}

      {/* Info box */}
      <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-5">
        <p className="text-sm font-bold text-blue-800 mb-1">How GPA is calculated</p>
        <p className="text-sm text-blue-700 leading-relaxed">
          Each course grade is multiplied by its ECTS credits, summed, then divided by total ECTS earned.
          Minimum 2.0 GPA required for graduation. Scale: A=4.0, B+=3.3, B=3.0, C+=2.3, C=2.0.
        </p>
      </div>
    </main>
  )
}
