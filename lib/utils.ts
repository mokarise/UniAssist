import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function gradeToLetter(grade: number): string {
  if (grade >= 4.0) return "A"
  if (grade >= 3.7) return "A-"
  if (grade >= 3.3) return "B+"
  if (grade >= 3.0) return "B"
  if (grade >= 2.7) return "B-"
  if (grade >= 2.3) return "C+"
  if (grade >= 2.0) return "C"
  if (grade >= 1.7) return "C-"
  if (grade >= 1.0) return "D"
  return "F"
}

export function gradeToColor(grade: number): string {
  if (grade >= 3.7) return "text-emerald-600"
  if (grade >= 3.0) return "text-blue-600"
  if (grade >= 2.0) return "text-amber-600"
  return "text-red-600"
}

export function calculateGPA(grades: { grade: number; ects: number }[]): number {
  if (grades.length === 0) return 0
  const totalPoints = grades.reduce((sum, g) => sum + g.grade * g.ects, 0)
  const totalEcts = grades.reduce((sum, g) => sum + g.ects, 0)
  return totalEcts > 0 ? Math.round((totalPoints / totalEcts) * 100) / 100 : 0
}
