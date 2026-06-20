import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { calculateGPA } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"
import { ProfileEditDialog } from "@/components/profile-edit-dialog"
import { User, Mail, BookOpen, Hash, Calendar, GraduationCap, TrendingUp, Shield } from "lucide-react"

async function getStudentData(userId: string) {
  const [user, grades] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.grade.findMany({ where: { userId }, include: { course: true } }),
  ])
  const gpa = calculateGPA(grades.map((g) => ({ grade: g.grade, ects: g.course.ects })))
  const totalEcts = grades.reduce((sum, g) => sum + g.course.ects, 0)
  return { user, gpa, totalEcts, courseCount: grades.length }
}

export default async function ProfilePage() {
  const session = await getServerSession(authOptions)
  if (!session) return null
  const { user, gpa, totalEcts, courseCount } = await getStudentData(session.user.id)
  if (!user) return null

  const initials = user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
  const standing = gpa >= 3.5 ? "Dean's List" : gpa >= 2.0 ? "Good Standing" : "Academic Probation"
  const standingColor = gpa >= 3.5 ? "text-emerald-700 bg-emerald-100" : gpa >= 2.0 ? "text-blue-700 bg-blue-100" : "text-red-700 bg-red-100"
  const progress = Math.round((totalEcts / 180) * 100)

  return (
    <main className="flex-1 space-y-6 p-6 lg:p-8">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1e3a5f] via-[#2a4f7c] to-[#1a5276] p-8 text-white shadow-xl">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 0%, transparent 55%)" }} />
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Avatar */}
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/20 text-white text-2xl font-black backdrop-blur-sm border-2 border-white/30 shadow-xl">
              {initials}
            </div>
            <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-emerald-400 border-2 border-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-black">{user.name}</h1>
            <p className="text-blue-200 mt-0.5">{user.program}</p>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <span className="text-xs font-semibold bg-white/15 border border-white/20 rounded-full px-3 py-1">{user.studentId}</span>
              <span className={`text-xs font-semibold rounded-full px-3 py-1 ${standingColor}`}>{standing}</span>
              <ProfileEditDialog name={user.name} email={user.email} />
            </div>
          </div>
          <div className="hidden sm:grid grid-cols-3 gap-4 text-center">
            {[
              { label: "GPA", value: gpa.toFixed(2), color: "text-emerald-300" },
              { label: "ECTS", value: totalEcts, color: "text-blue-300" },
              { label: "Courses", value: courseCount, color: "text-violet-300" },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-white/10 rounded-xl px-4 py-3 border border-white/20">
                <p className={`text-2xl font-black ${color}`}>{value}</p>
                <p className="text-xs text-blue-200 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Degree progress card */}
        <div className="rounded-2xl bg-white shadow-sm border border-slate-100 p-6 space-y-5">
          <h2 className="font-black text-slate-800">Degree Progress</h2>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="font-semibold text-slate-600">Bachelor&apos;s (B.Sc.)</span>
              <span className="font-black text-violet-600">{progress}%</span>
            </div>
            <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-600"
                style={{ width: `${progress}%` }} />
            </div>
            <p className="text-xs text-slate-400 mt-1.5">{totalEcts} of 180 ECTS earned</p>
          </div>

          <Separator />

          <div className="space-y-3">
            {[
              { label: "Year 1 (60 ECTS)", done: Math.min(totalEcts, 60), total: 60 },
              { label: "Year 2 (60 ECTS)", done: Math.min(Math.max(totalEcts - 60, 0), 60), total: 60 },
              { label: "Year 3 (60 ECTS)", done: Math.min(Math.max(totalEcts - 120, 0), 60), total: 60 },
            ].map(({ label, done, total }) => (
              <div key={label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500 font-medium">{label}</span>
                  <span className="font-bold text-slate-600">{done}/{total}</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-blue-400 to-indigo-500"
                    style={{ width: `${(done / total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Info panels */}
        <div className="lg:col-span-2 space-y-4">

          {/* Personal info */}
          <div className="rounded-2xl bg-white shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="font-black text-slate-800">Personal Information</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
              {[
                { icon: User, label: "Full Name", value: user.name },
                { icon: Mail, label: "Email", value: user.email },
                { icon: Hash, label: "Student ID", value: user.studentId },
                { icon: BookOpen, label: "Program", value: user.program },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3 px-6 py-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 mt-0.5">
                    <Icon className="h-4 w-4 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{label}</p>
                    <p className="text-sm font-semibold text-slate-700 mt-0.5 break-all">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Academic info */}
          <div className="rounded-2xl bg-white shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="font-black text-slate-800">Academic Overview</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
              {[
                { icon: TrendingUp, label: "Cumulative GPA", value: `${gpa.toFixed(2)} / 4.00` },
                { icon: GraduationCap, label: "ECTS Earned", value: `${totalEcts} / 180` },
                { icon: BookOpen, label: "Courses Completed", value: `${courseCount} courses` },
                { icon: Shield, label: "Academic Standing", value: standing },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3 px-6 py-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 mt-0.5">
                    <Icon className="h-4 w-4 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{label}</p>
                    <p className="text-sm font-semibold text-slate-700 mt-0.5">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Enrollment */}
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-5 flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100">
              <Calendar className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs font-semibold text-blue-500 uppercase tracking-wide">Enrolled Since</p>
              <p className="text-sm font-bold text-blue-800">{new Date(user.createdAt).getFullYear()} · Academic Year {new Date(user.createdAt).getFullYear()}/{new Date(user.createdAt).getFullYear() + 1}</p>
            </div>
          </div>

        </div>
      </div>
    </main>
  )
}
