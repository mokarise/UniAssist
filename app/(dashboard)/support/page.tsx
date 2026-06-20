import { Phone, Mail, Clock, MapPin } from "lucide-react"

const DEPARTMENTS = [
  {
    name: "Academic Affairs",
    description: "Grades, appeals, academic policies",
    phone: "+48 22 100 1001",
    email: "academic@uniassist.edu",
    hours: "Mon–Fri  9:00 – 16:00",
    room: "Building A, Room 110",
  },
  {
    name: "Student Services",
    description: "ID cards, enrollment, certificates",
    phone: "+48 22 100 1002",
    email: "student.services@uniassist.edu",
    hours: "Mon–Fri  8:30 – 15:30",
    room: "Building B, Room 5",
  },
  {
    name: "Registrar's Office",
    description: "Transcripts, official documents",
    phone: "+48 22 100 1003",
    email: "registrar@uniassist.edu",
    hours: "Mon–Fri  9:00 – 15:00",
    room: "Building A, Room 110",
  },
  {
    name: "Financial Aid & Scholarships",
    description: "Tuition, scholarships, payment plans",
    phone: "+48 22 100 1004",
    email: "financial@uniassist.edu",
    hours: "Mon–Fri  9:00 – 16:00",
    room: "Building C, Room 102",
  },
  {
    name: "IT Help Desk",
    description: "Portal access, WiFi, email issues",
    phone: "+48 22 100 1010",
    email: "helpdesk@uniassist.edu",
    hours: "Mon–Fri  8:00 – 20:00",
    room: "Building D, Room 1 (Ground Floor)",
  },
  {
    name: "Library",
    description: "Books, digital resources, study rooms",
    phone: "+48 22 100 1020",
    email: "library@uniassist.edu",
    hours: "Mon–Sat  8:00 – 22:00  ·  Sun 10:00 – 18:00",
    room: "Main Library Building",
  },
  {
    name: "Career Center",
    description: "Job placements, internships, CV help",
    phone: "+48 22 100 1030",
    email: "careers@uniassist.edu",
    hours: "Mon–Fri  9:00 – 17:00",
    room: "Building B, Room 210",
  },
  {
    name: "Student Counseling",
    description: "Psychological support, wellbeing",
    phone: "+48 22 100 1040",
    email: "counseling@uniassist.edu",
    hours: "Mon–Fri  9:00 – 16:00",
    room: "Building E, Room 3",
  },
  {
    name: "International Students Office",
    description: "Visas, exchange programmes, Erasmus",
    phone: "+48 22 100 1050",
    email: "international@uniassist.edu",
    hours: "Mon–Fri  10:00 – 15:00",
    room: "Building A, Room 205",
  },
  {
    name: "Campus Security",
    description: "Lost property, parking, emergencies",
    phone: "+48 22 100 9999",
    email: "security@uniassist.edu",
    hours: "24 / 7",
    room: "Building D, Ground Floor",
  },
]

export default function SupportPage() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100">Support</h1>
        <p className="text-slate-400 text-sm mt-1">Contact details for every university department</p>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {DEPARTMENTS.map((dept) => (
          <div
            key={dept.name}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm p-5 space-y-4 hover:shadow-md transition-shadow"
          >
            {/* Name + description */}
            <div>
              <p className="font-black text-slate-800 dark:text-slate-100">{dept.name}</p>
              <p className="text-xs text-slate-400 mt-0.5">{dept.description}</p>
            </div>

            {/* Details */}
            <div className="space-y-2.5">
              <a
                href={`tel:${dept.phone.replace(/\s/g, "")}`}
                className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors group"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/30 group-hover:bg-blue-100 transition-colors">
                  <Phone className="h-3.5 w-3.5 text-blue-500" />
                </div>
                {dept.phone}
              </a>

              <a
                href={`mailto:${dept.email}`}
                className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors group"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-50 dark:bg-violet-900/30 group-hover:bg-violet-100 transition-colors">
                  <Mail className="h-3.5 w-3.5 text-violet-500" />
                </div>
                {dept.email}
              </a>

              <div className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-900/30">
                  <Clock className="h-3.5 w-3.5 text-emerald-500" />
                </div>
                {dept.hours}
              </div>

              <div className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-900/30">
                  <MapPin className="h-3.5 w-3.5 text-amber-500" />
                </div>
                {dept.room}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
