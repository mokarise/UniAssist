import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

const courses = [
  { name: "Mathematics for Computer Science", code: "CS101", ects: 6, semester: 1 },
  { name: "Programming Fundamentals", code: "CS102", ects: 6, semester: 1 },
  { name: "Data Structures & Algorithms", code: "CS201", ects: 6, semester: 2 },
  { name: "Database Systems", code: "CS202", ects: 5, semester: 2 },
  { name: "Computer Networks", code: "CS301", ects: 5, semester: 3 },
  { name: "Operating Systems", code: "CS302", ects: 5, semester: 3 },
  { name: "Software Engineering", code: "CS401", ects: 4, semester: 4 },
  { name: "Web Development", code: "CS402", ects: 4, semester: 4 },
]

// grade on 4.0 scale
const gradeValues = [4.0, 4.0, 3.5, 3.0, 3.5, 2.5, 3.0, 4.0]

const announcements = [
  {
    title: "Summer Exam Session Schedule Published",
    content:
      "The summer exam session runs from June 10 to June 27, 2025. Please check the academic calendar for your individual exam dates and rooms. All exam registrations must be confirmed by May 30.",
  },
  {
    title: "Scholarship Applications Now Open",
    content:
      "Merit-based scholarship applications for the 2025/2026 academic year are now open. Students with a GPA of 3.5 or higher are encouraged to apply. Deadline: May 31, 2025. Visit the Scholarship Office (Building C, Room 102) or apply online.",
  },
  {
    title: "Library Extended Hours During Exam Period",
    content:
      "The university library will be open 24/7 from June 1 to June 30 to support students during the exam period. Silent study rooms can be reserved up to 3 days in advance through the library portal.",
  },
]

async function main() {
  console.log("Seeding database...")

  // Create courses
  const createdCourses = []
  for (const course of courses) {
    const created = await prisma.course.upsert({
      where: { code: course.code },
      update: {},
      create: course,
    })
    createdCourses.push(created)
  }
  console.log(`Created ${createdCourses.length} courses`)

  // Create student
  const hashedPassword = await bcrypt.hash("password123", 12)
  const student = await prisma.user.upsert({
    where: { email: "student@uniassist.com" },
    update: {},
    create: {
      name: "Anna Kowalska",
      email: "student@uniassist.com",
      password: hashedPassword,
      studentId: "S2024001",
      program: "Computer Science (B.Sc.)",
    },
  })
  console.log(`Created student: ${student.email}`)

  // Create grades
  let gradesCreated = 0
  for (let i = 0; i < createdCourses.length; i++) {
    const course = createdCourses[i]
    const gradeVal = gradeValues[i]
    const academicYear = course.semester <= 2 ? 2023 : 2024
    const sem = course.semester % 2 === 1 ? 1 : 2

    await prisma.grade.upsert({
      where: { userId_courseId: { userId: student.id, courseId: course.id } },
      update: {},
      create: {
        userId: student.id,
        courseId: course.id,
        grade: gradeVal,
        year: academicYear,
        semester: sem,
      },
    })
    gradesCreated++
  }
  console.log(`Created ${gradesCreated} grades`)

  // Create announcements
  await prisma.announcement.deleteMany()
  for (const ann of announcements) {
    await prisma.announcement.create({ data: ann })
  }
  console.log(`Created ${announcements.length} announcements`)

  console.log("Done!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
