import type { AcademicApproval, AgendaItem, DraftTemplate, LeaveRequest, Lesson, Section, Student, SubjectId, TeachingTask } from '../core/academic-dashboard.ts'
import { schoolActorId } from '../core/workspace.ts'
import type { TranslationKey } from '../shared/i18n/resources.ts'
import type { DemoSchool } from './school-dashboard.ts'

export const demoAcademicSession = { year: 2026, startsOn: '2026-01-01', endsOn: '2026-12-31' }

export const academicDate = '2026-12-07'

export interface AcademicFixture {
  sections: Section[]
  students: Student[]
  lessons: Lesson[]
  tasks: TeachingTask[]
  agenda: AgendaItem[]
  approvals: AcademicApproval[]
  leave: LeaveRequest[]
  drafts: Partial<Record<string, DraftTemplate>>
}

const dhakaStudents = ['studentAfiya', 'studentIshan', 'studentJoya', 'studentNabil', 'studentPuja', 'studentRaihan', 'studentSami', 'studentZara'] as const
const meghnaStudents = ['studentAnika', 'studentFahim', 'studentLina', 'studentMahir', 'studentNila', 'studentRumi', 'studentShuvo', 'studentTuli'] as const

export function makeAcademicFixture(school: DemoSchool): AcademicFixture {
  const tenant = school.id
  const dhaka = tenant === 'dhaka'
  const actor = schoolActorId(tenant, 'teacher')
  const mentor = schoolActorId(tenant, 'class-teacher')
  const home: Section = { id: tenant + ':section:home', grade: dhaka ? 8 : 7, letter: dhaka ? 'a' : 'b', room: dhaka ? 204 : 107, teacherId: actor, classTeacherId: mentor }
  const second: Section = { id: tenant + ':section:second', grade: dhaka ? 9 : 8, letter: 'b', room: dhaka ? 305 : 209, teacherId: actor }
  const third: Section = { id: tenant + ':section:third', grade: dhaka ? 7 : 6, letter: 'a', room: dhaka ? 107 : 112, teacherId: schoolActorId(tenant, 'school-admin') + ':sample-teacher' }
  const sections = [home, second, third]
  const names = dhaka ? dhakaStudents : meghnaStudents
  const students = sections.flatMap((section, index) => names.map((_, roll): Student => {
    const name = names[(roll + index * 3) % names.length]!
    return {
      id: section.id + ':student:' + (roll + 1), sectionId: section.id,
      name, roll: roll + 1,
      photoUrl: '/student-portraits/' + name.slice('student'.length).toLowerCase() + '.webp',
      status: roll === 7 || (index === 0 && roll === 6) ? 'absent' : index < 2 && roll === 5 ? 'late' : 'present',
      results: {
        currentTerm: 66 + index * 4 + (roll * 7 + (dhaka ? 0 : 3)) % 22,
        previousTerm: 62 + index * 3 + (roll * 7 + (dhaka ? 0 : 3)) % 22,
      },
    }
  }))
  const time = (day: string, clock: string) => day + 'T' + clock + ':00+06:00'
  const nextDay = '2026-12-08'
  const lessons: Lesson[] = [
    { id: tenant + ':lesson:math-1', teacherId: actor, sectionId: home.id, subject: 'mathematics', title: 'lessonFractions', startsAt: time(academicDate, '09:00'), endsAt: time(academicDate, '09:40') },
    { id: tenant + ':lesson:science-1', teacherId: actor, sectionId: second.id, subject: 'science', title: 'lessonPlantCells', startsAt: time(academicDate, '10:20'), endsAt: time(academicDate, '11:00') },
    { id: tenant + ':lesson:math-2', teacherId: actor, sectionId: second.id, subject: 'mathematics', title: 'lessonLinearGraphs', startsAt: time(academicDate, '12:10'), endsAt: time(academicDate, '12:50') },
    { id: tenant + ':lesson:science-2', teacherId: actor, sectionId: home.id, subject: 'science', title: 'lessonPlantCells', startsAt: time(nextDay, '09:40'), endsAt: time(nextDay, '10:20') },
    { id: tenant + ':lesson:bangla-1', teacherId: mentor, sectionId: home.id, subject: 'banglaSubject', title: 'lessonReading', startsAt: time(academicDate, '11:00'), endsAt: time(academicDate, '11:40') },
  ]
  const assignment = (id: string, section: Section, subject: SubjectId, title: TranslationKey, submitted: number, pending: number, kind: TeachingTask['kind'] = 'homework'): TeachingTask => ({
    id: tenant + ':work:' + id, sectionId: section.id, teacherId: subject === 'banglaSubject' ? mentor : section.teacherId,
    subject, title, assigned: names.length, submitted, pending, kind, due: kind === 'marks' ? '2026-12-09' : '2026-12-08',
  })
  const tasks = [
    assignment('fractions', home, 'mathematics', 'taskFractions', 6, 3),
    assignment('cells', second, 'science', 'taskCells', 5, 2),
    assignment('reading', home, 'banglaSubject', 'taskReading', 7, 2),
    assignment('quiz', home, 'mathematics', 'taskQuizMarks', 8, 4, 'marks'),
    assignment('third', third, 'mathematics', 'taskFractions', 5, 2),
  ]
  const agenda: AgendaItem[] = [
    { id: tenant + ':agenda:notice', kind: 'notice', title: 'examRoutinePublished', date: '2026-12-07' },
    { id: tenant + ':agenda:materials', kind: 'notice', title: 'classMaterialsNotice', date: '2026-12-07', sectionId: home.id },
    { id: tenant + ':agenda:third', kind: 'notice', title: 'laboratoryNotice', date: '2026-12-08', sectionId: third.id },
    { id: tenant + ':agenda:guardian', kind: 'event', title: 'guardianMeeting', date: '2026-12-10' },
    { id: tenant + ':agenda:home-exam', kind: 'exam', title: 'mathematicsExam', date: '2026-12-13', sectionId: home.id, subject: 'mathematics' },
    { id: tenant + ':agenda:second-exam', kind: 'exam', title: 'scienceExam', date: '2026-12-14', sectionId: second.id, subject: 'science' },
    { id: tenant + ':agenda:third-exam', kind: 'exam', title: 'readingExam', date: '2026-12-15', sectionId: third.id, subject: 'banglaSubject' },
  ]
  return {
    sections, students, lessons, tasks, agenda,
    approvals: [
      { id: tenant + ':approval:calendar', title: 'approvalExamCalendar', approved: false },
      { id: tenant + ':approval:moderation', title: 'approvalModeration', approved: false },
      { id: tenant + ':approval:activity', title: 'approvalActivity', approved: false },
    ],
    leave: [
      { id: tenant + ':leave:home', studentId: home.id + ':student:7', date: '2026-12-09', approved: false },
      { id: tenant + ':leave:third', studentId: third.id + ':student:8', date: '2026-12-09', approved: false },
    ],
    drafts: {},
  }
}
