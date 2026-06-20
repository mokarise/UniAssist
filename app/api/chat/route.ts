import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import OpenAI from "openai"
import { prisma } from "@/lib/prisma"

const SYSTEM_PROMPT = `You are UniAssist, a helpful and friendly university student portal assistant. You help students navigate academic life.

## University Knowledge Base

### Course Registration
Q: How do I register for courses?
A: Log into the student portal, navigate to "Course Registration", select your desired courses and click Register. Registration for the next semester opens 2 weeks before the current semester ends.

Q: What is the deadline to add or drop a course?
A: You can add courses in the first 2 weeks of the semester. Courses may be dropped without penalty until Week 4. After Week 4, a "W" (withdrawal) grade is recorded.

Q: How do I register for next semester?
A: Course registration opens on the 15th of the month before the semester starts. Go to Course Registration in the student portal.

### Grades & GPA
Q: What is the grading scale?
A: A=4.0 (90-100%), A-=3.7 (87-89%), B+=3.3 (83-86%), B=3.0 (80-82%), B-=2.7 (77-79%), C+=2.3 (73-76%), C=2.0 (70-72%), D=1.0 (60-69%), F=0.0 (below 60%).

Q: How is GPA calculated?
A: GPA = sum of (grade × ECTS credits) ÷ total ECTS credits. Example: A (4.0) in a 6-ECTS course + B (3.0) in a 4-ECTS course = (24+12)/10 = 3.6 GPA.

Q: How do I appeal a grade?
A: Submit a Grade Appeal Form to the Academic Affairs office (Building A, Room 110) within 30 days of receiving your grade. Include your student ID, course name, and reason.

### Documents & Transcripts
Q: How do I request an official transcript?
A: Request official transcripts through the student portal under "Documents & Transcripts". Allow 5-7 business days. Fee: 10 PLN per copy.

Q: How do I get a student ID card?
A: Visit Student Services in Building B with your enrollment confirmation and a passport photo. IDs are issued within 3-5 business days.

### Academic Requirements
Q: What are the graduation requirements?
A: Bachelor's degree: 180 ECTS credits, minimum 2.0 GPA, completed thesis/capstone. Master's degree: 120 ECTS credits, minimum 2.5 GPA, completed thesis.

Q: What is ECTS?
A: ECTS (European Credit Transfer and Accumulation System) measures student workload. 1 ECTS ≈ 25-30 hours of work including lectures, self-study, and exams.

Q: What is the attendance policy?
A: Minimum 75% attendance is required for all courses. Missing more than 25% without valid excuse may result in course failure.

### Academic Support
Q: How do I contact my academic advisor?
A: Your advisor's contact is in your Profile page. Walk-in hours: Building A, Room 205, Monday–Friday 9:00–15:00.

Q: What student services are available?
A: Academic advising, career counseling, psychological counseling, disability services, international student support, scholarship office, and sports facilities.

### Campus & Facilities
Q: What are the Dean's office hours? Is the Dean's office open tomorrow?
A: The Dean's Office is open Monday–Friday 9:00–15:00, Building A, Room 101. It is closed on weekends and public holidays. For urgent matters outside office hours, email dean@uniassist.edu.

Q: What are the library hours?
A: Library is open Mon–Sat 8:00–22:00, Sun 10:00–18:00. Digital library access is available 24/7 through the portal.

Q: What student clubs are there?
A: Over 50 clubs including technology groups, sports teams, cultural organizations, debate club, photography club, and volunteer organizations. Browse in Student Activities.

### Financial Aid
Q: How do I apply for a scholarship?
A: Scholarship applications open in October. Minimum 3.5 GPA required for merit scholarships. Apply at the Scholarship Office (Building C, Room 102) or online.

### Academic Calendar
Q: When are the exam sessions?
A: Winter exams: January 22 – February 8. Summer exams: June 10 – June 27. Make-up exams: September.

Q: When does the next semester start?
A: Semester 1 (Winter) begins in October. Semester 2 (Summer) begins in February. Check the academic calendar for exact dates.

Q: How do I get a parking permit?
A: Apply at the Campus Security office (Building D, ground floor) with your student ID and vehicle registration. Annual fee: 50 PLN.

Q: What is the WiFi on campus?
A: Connect to "UniAssist-WiFi". Use your student email and portal password to authenticate.

## Instructions
- Always respond in the SAME LANGUAGE the user uses (Polish or English). Detect this automatically.
- If the user writes in Polish, respond entirely in Polish. If in English, respond in English.
- Be concise, warm, and helpful.
- If you don't know a specific detail, say so and suggest the right office to contact.
- For live data like current grades or announcements, direct them to the relevant portal page.
- Keep responses focused and under 150 words unless more detail is genuinely needed.`

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return new Response("Unauthorized", { status: 401 })
  }

  let messages: { role: string; content: string }[]
  try {
    const body = await req.json()
    messages = body.messages
  } catch {
    return new Response("Invalid JSON", { status: 400 })
  }

  if (!process.env.OPENAI_API_KEY) {
    return new Response(
      "AI chat is not configured. Please set OPENAI_API_KEY in your environment variables.",
      { status: 503 }
    )
  }

  // Fetch student's real data to inject into system prompt
  const [grades, announcements] = await Promise.all([
    prisma.grade.findMany({
      where: { userId: session.user.id },
      include: { course: true },
      orderBy: { course: { semester: "asc" } },
    }),
    prisma.announcement.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ])

  const totalEcts = grades.reduce((sum, g) => sum + g.course.ects, 0)
  const gpa = grades.length
    ? Math.round((grades.reduce((sum, g) => sum + g.grade * g.course.ects, 0) / totalEcts) * 100) / 100
    : 0

  const gradeToLetter = (g: number) => {
    if (g >= 4.0) return "A"
    if (g >= 3.7) return "A-"
    if (g >= 3.3) return "B+"
    if (g >= 3.0) return "B"
    if (g >= 2.7) return "B-"
    if (g >= 2.3) return "C+"
    if (g >= 2.0) return "C"
    if (g >= 1.0) return "D"
    return "F"
  }

  const PROFESSORS: Record<string, string> = {
    CS101: "Prof. Kowalski",
    CS102: "Prof. Nowak",
    CS201: "Prof. Wiśniewska",
    CS202: "Prof. Zając",
    CS301: "Prof. Malinowski",
    CS302: "Prof. Dąbrowski",
    CS401: "Prof. Lewandowska",
    CS402: "Prof. Wróbel",
  }

  const SCHEDULE = [
    { code: "CS301", name: "Data Structures & Algorithms", days: "Monday, Wednesday", time: "08:00 – 09:30", room: "Room A101", type: "Lecture" },
    { code: "CS302", name: "Computer Networks",           days: "Tuesday, Thursday",  time: "10:00 – 11:30", room: "Room B204", type: "Lecture" },
    { code: "CS401", name: "Software Engineering",        days: "Monday",             time: "12:00 – 13:30", room: "Lab C205", type: "Lab" },
    { code: "CS402", name: "Machine Learning",            days: "Wednesday, Friday",  time: "14:00 – 15:30", room: "Room D302", type: "Lecture" },
    { code: "CS301", name: "Data Structures & Algorithms", days: "Friday",            time: "09:00 – 10:00", room: "Room A101", type: "Exercise" },
    { code: "CS302", name: "Computer Networks",           days: "Thursday",           time: "13:00 – 14:00", room: "Lab B101", type: "Lab" },
  ]

  const studentContext = `
## Student Profile
- Name: ${session.user.name}
- Student ID: ${session.user.studentId}
- Program: ${session.user.program}
- Cumulative GPA: ${gpa.toFixed(2)} / 4.00
- ECTS Earned: ${totalEcts} / 180
- Academic Standing: ${gpa >= 3.5 ? "Dean's List" : gpa >= 2.0 ? "Good Standing" : "Academic Probation"}

## Enrolled Courses & Grades
${grades.map((g) => {
  const prof = PROFESSORS[g.course.code] ?? "Prof. TBA"
  return `- ${g.course.name} (${g.course.code}): Grade ${gradeToLetter(g.grade)} (${g.grade.toFixed(1)}/4.0), ${g.course.ects} ECTS, Semester ${g.semester === 1 ? "Winter" : "Summer"} ${g.year}/${g.year + 1}, Instructor: ${prof}`
}).join("\n")}

## Weekly Class Schedule (Current Semester)
${SCHEDULE.map((s) => `- ${s.name} (${s.code}): ${s.days}, ${s.time}, ${s.room} [${s.type}]`).join("\n")}

## Latest Announcements
${announcements.map((a) => `- ${a.title}: ${a.content.slice(0, 120)}...`).join("\n")}
`

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT + "\n\n" + studentContext },
        ...messages.slice(-10).map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ],
      stream: true,
      max_tokens: 400,
      temperature: 0.7,
    })

    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder()
        try {
          for await (const chunk of completion) {
            const text = chunk.choices[0]?.delta?.content ?? ""
            if (text) {
              controller.enqueue(encoder.encode(text))
            }
          }
        } finally {
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error)
    console.error("OpenAI error:", msg)
    return new Response(`AI error: ${msg}`, { status: 502 })
  }
}
