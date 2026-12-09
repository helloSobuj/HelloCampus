import { academicDate, demoAcademicSession, makeAcademicFixture } from './academic-fixtures.ts'
import { dashboardFixture, demoSchools } from './school-dashboard.ts'
import { teacherDirectory } from './teacher-directory.ts'
import { schoolActorId, UnknownTenant } from '../core/workspace.ts'
import type { AgendaItem, RollStatus, Section, Student, SubjectId } from '../core/academic-dashboard.ts'
import type { LocalizedName, TranslationKey } from '../shared/i18n/resources.ts'

const givenNames: LocalizedName[] = [
  ['Anika', 'আনিকা'], ['Rafi', 'রাফি'], ['Tasnim', 'তাসনিম'], ['Fahim', 'ফাহিম'],
  ['Nusrat', 'নুসরাত'], ['Arman', 'আরমান'], ['Nabila', 'নাবিলা'], ['Saif', 'সাইফ'],
  ['Jannat', 'জান্নাত'], ['Tahmid', 'তাহমিদ'], ['Labiba', 'লাবিবা'], ['Ishraq', 'ইশরাক'],
  ['Maliha', 'মালিহা'], ['Shadman', 'শাদমান'], ['Afsana', 'আফসানা'], ['Samin', 'সামিন'],
]
const surnames: LocalizedName[] = [
  ['Rahman', 'রহমান'], ['Hossain', 'হোসেন'], ['Islam', 'ইসলাম'], ['Chowdhury', 'চৌধুরী'],
  ['Akter', 'আক্তার'], ['Karim', 'করিম'], ['Hasan', 'হাসান'], ['Ahmed', 'আহমেদ'],
  ['Sultana', 'সুলতানা'], ['Das', 'দাস'], ['Roy', 'রায়'], ['Miah', 'মিয়া'],
]
const subjects = ['mathematics', 'science', 'banglaSubject'] as const satisfies readonly SubjectId[]
const sectionLetters = ['a', 'b', 'c', 'd'] as const
const bookTitles: LocalizedName[] = [
  ['Stories from the Padma', 'পদ্মার গল্প'], ['A Field Guide to Birds', 'পাখি চেনার বই'],
  ['The Night Sky', 'রাতের আকাশ'], ['Bengal Through Maps', 'মানচিত্রে বাংলা'],
]

function nameAt(index: number): LocalizedName {
  const first = givenNames[index % givenNames.length]!
  const last = surnames[Math.floor(index / givenNames.length) % surnames.length]!
  return [first[0] + ' ' + last[0], first[1] + ' ' + last[1]]
}

function portion(total: number, count: number, index: number) {
  return Math.floor(total / count) + Number(index < total % count)
}

function buildSchool(tenantId: string) {
  const school = demoSchools.find(({ id }) => id === tenantId)
  if (!school) throw new UnknownTenant(tenantId)

  const academic = makeAcademicFixture(school)
  const dashboard = dashboardFixture(school)
  const seedTeachers = teacherDirectory(tenantId)
  const teachers = [
    ...seedTeachers.map((teacher, index) => ({ ...teacher, onCampus: index !== 7 })),
    ...Array.from({ length: dashboard.teachers - seedTeachers.length }, (_, index) => ({
      id: tenantId + ':teacher:' + (index + 9), name: nameAt(index + 40),
      role: 'teacher' as const, subjects: [subjects[index % subjects.length]!],
      sections: [] as Section[], lessonsToday: 0, studentIds: [] as string[], onCampus: true,
    })),
  ]
  const offCampus = dashboard.teachers - dashboard.onCampus
  teachers.slice(teachers.length - offCampus + 1).forEach((teacher) => { teacher.onCampus = false })

  const slots = [5, 6, 7, 8, 9, 10].flatMap((grade) => sectionLetters.map((letter) => ({ grade, letter })))
  const sections = [...academic.sections, ...slots
    .filter(({ grade, letter }) => !academic.sections.some((section) => section.grade === grade && section.letter === letter))
    .slice(0, dashboard.sections - academic.sections.length)
    .map((slot, index): Section => ({
      ...slot, id: tenantId + ':section:' + slot.grade + slot.letter,
      room: 401 + index, teacherId: teachers[index + 8]!.id,
    }))]

  const seedStudents = new Map(academic.students.map((student) => [student.id, student]))
  const today = { ...dashboard.today }
  for (const { status } of seedStudents.values()) today[status]--
  const remaining = school.enrollment - seedStudents.size
  let extra = 0
  const students = sections.flatMap((section, index) => Array.from({
    length: portion(school.enrollment, sections.length, index),
  }, (_, seat): Student => {
    const id = section.id + ':student:' + (seat + 1)
    const seed = seedStudents.get(id)
    if (seed) return seed
    const rank = (extra * (tenantId === 'dhaka' ? 101 : 103)) % remaining
    const status = rank < today.absent ? 'absent' : rank < today.absent + today.late ? 'late' : 'present'
    const ordinal = extra++
    return {
      id, sectionId: section.id, name: nameAt(ordinal + (tenantId === 'dhaka' ? 0 : 53)), roll: seat + 1,
      status, results: { currentTerm: 58 + (ordinal * 13) % 41, previousTerm: 54 + (ordinal * 11) % 42 },
    }
  }))
  const teachersWithRosters = teachers.map((teacher) => {
    const assigned = sections.filter((section) => section.teacherId === teacher.id || section.classTeacherId === teacher.id)
    const ids = new Set(assigned.map(({ id }) => id))
    return { ...teacher, sections: assigned, studentIds: students.filter((student) => ids.has(student.sectionId)).map(({ id }) => id) }
  })

  const first = academic.students[0]!
  const second = academic.students.find(({ sectionId }) => sectionId !== first.sectionId)!
  const siblings = new Set([first.id, second.id])
  const guardians = [
    { id: schoolActorId(tenantId, 'guardian'), name: nameAt(175), studentIds: [...siblings] },
    ...students.filter(({ id }) => !siblings.has(id)).map((student, index) => ({
      id: tenantId + ':guardian:' + (index + 2), name: nameAt(index + 63), studentIds: [student.id],
    })),
  ]
  const session = { id: tenantId + ':session:' + demoAcademicSession.year, ...demoAcademicSession }
  const history = [...dashboard.history.previous, ...dashboard.history.current]
  const attendance = history.flatMap(({ date, present, late }, day) => students.map((student, index) => {
    const rank = (index + day * 37) % students.length
    const status: RollStatus = date === academicDate ? student.status : rank < present ? 'present' : rank < present + late ? 'late' : 'absent'
    return { studentId: student.id, date, status }
  }))
  const invoices = students.map((student, index) => {
    const settled = index % 4 === 0
    const unpaid = index % 8 === 7
    const paying = students.length - Math.floor(students.length / 8)
    const paid = unpaid ? 0 : portion(dashboard.fees.collected, paying, index - Math.floor(index / 8))
    const dueIndex = index - Math.floor(index / 4) - 1
    const balance = settled ? 0 : portion(dashboard.fees.outstanding, students.length - Math.ceil(students.length / 4), dueIndex)
    const id = tenantId + ':invoice:' + (index + 1)
    return { id, studentId: student.id, dueOn: '2026-12-15', amount: paid + balance, paid, balance }
  })
  const payments = invoices.filter(({ paid }) => paid > 0).map((invoice, index) => ({
    id: tenantId + ':receipt:' + (index + 1), invoiceId: invoice.id, studentId: invoice.studentId,
    amount: invoice.paid, date: '2026-12-06',
  }))
  const lessons = [...academic.lessons]
  const tasks = [...academic.tasks]
  const agenda = [...academic.agenda]
  for (const section of sections) {
    if (!lessons.some((lesson) => lesson.sectionId === section.id)) {
      subjects.forEach((subject, index) => {
        const hour = String(9 + index).padStart(2, '0')
        const title = (['lessonFractions', 'lessonPlantCells', 'lessonReading'] as const)[index]!
        lessons.push({
          id: section.id + ':lesson:' + subject, sectionId: section.id, teacherId: section.teacherId,
          subject, title, startsAt: academicDate + 'T' + hour + ':00:00+06:00',
          endsAt: academicDate + 'T' + hour + ':40:00+06:00',
        })
      })
    }
    if (!tasks.some((task) => task.sectionId === section.id)) {
      const roster = students.filter((student) => student.sectionId === section.id)
      const submitted = Math.floor(roster.length * .8)
      tasks.push({
        id: section.id + ':work:math', sectionId: section.id, teacherId: section.teacherId,
        subject: 'mathematics', title: 'taskFractions', kind: 'homework',
        assigned: roster.length, submitted, pending: Math.floor(submitted / 2), due: '2026-12-10',
      })
    }
    if (!agenda.some((item) => item.kind === 'exam' && item.sectionId === section.id)) {
      agenda.push({
        id: section.id + ':exam:math', kind: 'exam', sectionId: section.id,
        subject: 'mathematics', title: 'mathematicsExam', date: '2026-12-13',
      } satisfies AgendaItem)
    }
  }
  const homework = tasks.filter(({ kind }) => kind === 'homework')
  const submissions = homework.flatMap((task) => students
    .filter((student) => student.sectionId === task.sectionId && student.roll <= task.submitted)
    .map((student) => ({ studentId: student.id, taskId: task.id, date: '2026-12-07' })))
  const admissions = Array.from({ length: dashboard.admissions }, (_, index) => ({
    id: tenantId + ':application:' + (index + 1), name: nameAt(index + 113),
    grade: 5 + index % 6, date: '2026-12-' + String(1 + index % 7).padStart(2, '0'),
    status: (['submitted', 'underReview', 'shortlisted'] as const)[index % 3]!,
  }))
  const library = students.filter((_, index) => index % 5 === 0 || siblings.has(students[index]!.id))
    .map((student, index) => ({
      id: tenantId + ':loan:' + (index + 1), studentId: student.id, title: bookTitles[index % bookTitles.length]!,
      borrowedOn: '2026-12-03', dueOn: '2026-12-17', returnedOn: index % 3 === 2 ? '2026-12-07' : null,
    }))
  const staff = Array.from({ length: 18 }, (_, index) => ({
    id: tenantId + ':staff:' + (index + 1), name: nameAt(index + 97),
    role: (['financeOfficer', 'admissionsOfficer', 'librarian', 'hrOfficer'] as const satisfies readonly TranslationKey[])[index % 4]!,
  }))
  const enrollments = students.map(({ id, sectionId }) => ({ studentId: id, sectionId, sessionId: session.id }))
  return {
    school, session, students: students.map((student, index) => ({ ...student, gender: (index + Math.floor(index / 7)) % 5 < 2 ? 'female' as const : 'male' as const })), sections, enrollments, teachers: teachersWithRosters, staff, guardians, attendance,
    invoices, payments, lessons, homework, submissions, agenda, admissions, library, subjects,
    studentActor: { id: schoolActorId(tenantId, 'student'), studentId: first.id },
  }
}

const schools = new Map<string, ReturnType<typeof buildSchool>>()

export function demoSchoolData(tenantId: string) {
  const existing = schools.get(tenantId)
  if (existing) return existing
  const school = buildSchool(tenantId)
  schools.set(tenantId, school)
  return school
}
