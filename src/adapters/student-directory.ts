import { demoSchoolData } from './demo-school-data.ts'
import type { StudentDirectoryEntry } from '../core/student-directory.ts'

export function studentDirectory(tenantId: string): StudentDirectoryEntry[] {
  const { students, sections } = demoSchoolData(tenantId)
  const byId = new Map(sections.map((section) => [section.id, section]))
  return students.map((student) => ({ student, section: byId.get(student.sectionId)! }))
    .sort((a, b) => a.section.grade - b.section.grade
      || a.section.letter.localeCompare(b.section.letter)
      || a.student.roll - b.student.roll)
}

const demoPortraits = {
  female: ['afiya', 'anika', 'joya', 'lina', 'nila', 'puja', 'rumi', 'tuli', 'zara'],
  male: ['fahim', 'ishan', 'mahir', 'nabil', 'raihan', 'sami', 'shuvo'],
}

export function studentRoster(tenantId: string) {
  const { students, guardians, attendance, invoices, session } = demoSchoolData(tenantId)
  const guardianByStudent = new Map(guardians.flatMap((guardian) =>
    guardian.studentIds.map((id) => [id, guardian.name] as const)))
  const invoicesByStudent = new Map(invoices.map((invoice) => [invoice.studentId, invoice]))
  const attendanceByStudent = new Map<string, { attended: number; total: number }>()
  for (const { studentId, status } of attendance) {
    const totals = attendanceByStudent.get(studentId) ?? { attended: 0, total: 0 }
    totals.total++
    if (status !== 'absent') totals.attended++
    attendanceByStudent.set(studentId, totals)
  }
  const detailsByStudent = new Map(students.map(({ id, gender, photoUrl }, index) => {
    const portraits = demoPortraits[gender]
    const invoice = invoicesByStudent.get(id)
    const totals = attendanceByStudent.get(id)
    const fee = !invoice ? null : invoice.balance === 0 ? 'paid' : invoice.paid > 0 ? 'partial' : 'unpaid'
    return [id, {
      displayId: `${tenantId.toUpperCase()}-${String(session.year).slice(-2)}-${String(index + 1).padStart(4, '0')}`,
      photoUrl: photoUrl ?? '/student-portraits/' + portraits[index % portraits.length] + '.webp',
      guardian: guardianByStudent.get(id),
      attendancePercent: totals ? Math.round(100 * totals.attended / totals.total) : null,
      fee,
    }] as const
  }))
  return studentDirectory(tenantId).map((entry) => ({ ...entry, ...detailsByStudent.get(entry.student.id)! }))
}
