import { academicRoles, averageScore, draftTemplates, rollStatuses, sectionRollCall } from '../core/academic-dashboard.ts'
import type { AcademicAction, AcademicContext, AcademicDashboardService, AcademicOverview } from '../core/academic-dashboard.ts'
import { schoolActorId, UnknownTenant } from '../core/workspace.ts'
import { academicDate, makeAcademicFixture } from './academic-fixtures.ts'
import type { AcademicFixture } from './academic-fixtures.ts'
import { dashboardFixture, demoSchools } from './school-dashboard.ts'
import type { DemoSchool } from './school-dashboard.ts'

class OutsideAcademicScope extends Error {
  constructor() {
    super('Demo record is outside the current academic workspace')
    this.name = 'OutsideAcademicScope'
  }
}

function project(context: AcademicContext, fixture: AcademicFixture, initial: AcademicFixture, school: DemoSchool): AcademicOverview {
  const base = { date: academicDate, schoolName: school.name }
  const { profile } = context

  if (profile.role === 'principal') {
    const snapshot = dashboardFixture(school)
    const before = sectionRollCall(initial.students, academicDate)
    const after = sectionRollCall(fixture.students, academicDate)
    return {
      ...base, role: 'principal', agenda: fixture.agenda, approvals: fixture.approvals,
      fees: snapshot.fees, teachers: snapshot.teachers, teachersOnCampus: snapshot.onCampus, sections: snapshot.sections,
      schoolAttendance: {
        date: academicDate,
        present: snapshot.today.present + after.present - before.present,
        late: snapshot.today.late + after.late - before.late,
        absent: snapshot.today.absent + after.absent - before.absent,
      },
      comparison: fixture.sections.map((section) => {
        const roster = fixture.students.filter((student) => student.sectionId === section.id)
        return { section, rollCall: sectionRollCall(roster, academicDate), average: {
          currentTerm: averageScore(roster, 'currentTerm'), previousTerm: averageScore(roster, 'previousTerm'),
        } }
      }),
    }
  }

  if (profile.role === 'teacher') {
    const lessons = fixture.lessons.filter((lesson) => lesson.teacherId === profile.userId)
    const taught = new Set(lessons.map((lesson) => lesson.sectionId))
    return {
      ...base, role: 'teacher', lessons, sections: fixture.sections.filter((section) => taught.has(section.id)),
      students: fixture.students.filter((student) => taught.has(student.sectionId)).map(
        ({ id, sectionId, name, roll, status }) => ({ id, sectionId, name, roll, status }),
      ),
      tasks: fixture.tasks.filter((task) => task.teacherId === profile.userId && lessons.some(
        (lesson) => lesson.sectionId === task.sectionId && lesson.subject === task.subject,
      )),
      agenda: fixture.agenda.filter((item) => !item.sectionId || lessons.some(
        (lesson) => lesson.sectionId === item.sectionId && (!item.subject || lesson.subject === item.subject),
      )),
    }
  }

  const section = fixture.sections.find((item) => item.classTeacherId === profile.userId)
  if (!section) throw new OutsideAcademicScope()
  const students = fixture.students.filter((student) => student.sectionId === section.id)
  const rosterIds = new Set(students.map((student) => student.id))
  return {
    ...base, role: 'class-teacher', section, students,
    agenda: fixture.agenda.filter((item) => !item.sectionId || item.sectionId === section.id),
    homework: fixture.tasks.filter((task) => task.sectionId === section.id && task.kind === 'homework'),
    leave: fixture.leave.filter((request) => rosterIds.has(request.studentId)),
    drafts: Object.fromEntries(Object.entries(fixture.drafts).filter(([id]) => rosterIds.has(id))),
  }
}

function update(fixture: AcademicFixture, view: AcademicOverview, action: AcademicAction): AcademicFixture {
  switch (action.kind) {
    case 'roll-call': {
      if (view.role === 'principal') throw new OutsideAcademicScope()
      const roster = view.students.filter((student) => student.sectionId === action.sectionId)
      const entries = new Map(action.entries.map(({ studentId, status }) => [studentId, status]))
      if (!roster.length || action.entries.length !== roster.length || entries.size !== roster.length
        || roster.some(({ id }) => !rollStatuses.some((status) => status === entries.get(id)))) {
        throw new OutsideAcademicScope()
      }
      return { ...fixture, students: fixture.students.map((student) => {
        const status = entries.get(student.id)
        return status ? { ...student, status } : student
      }) }
    }
    case 'review-task':
      if (view.role !== 'teacher' || !view.tasks.some(({ id }) => id === action.id)) throw new OutsideAcademicScope()
      return { ...fixture, tasks: fixture.tasks.map((task) => task.id === action.id ? { ...task, pending: 0 } : task) }
    case 'approve':
      if (view.role !== 'principal' || !view.approvals.some(({ id }) => id === action.id)) throw new OutsideAcademicScope()
      return { ...fixture, approvals: fixture.approvals.map((item) => item.id === action.id ? { ...item, approved: true } : item) }
    case 'leave':
      if (view.role !== 'class-teacher' || !view.leave.some(({ id }) => id === action.id)) throw new OutsideAcademicScope()
      return { ...fixture, leave: fixture.leave.map((item) => item.id === action.id ? { ...item, approved: true } : item) }
    case 'draft':
      if (view.role !== 'class-teacher' || !view.students.some(({ id }) => id === action.studentId)
        || !draftTemplates.includes(action.template)) throw new OutsideAcademicScope()
      return { ...fixture, drafts: { ...fixture.drafts, [action.studentId]: action.template } }
  }
}

export function createAcademicService(): AcademicDashboardService {
  const originals = new Map<string, AcademicFixture>(demoSchools.map((school) => [school.id, makeAcademicFixture(school)]))
  const changes = new Map<string, AcademicFixture>()

  function resolve(context: AcademicContext) {
    const school = demoSchools.find((item) => item.id === context.tenantId)
    const original = originals.get(context.tenantId)
    if (!school || !original) throw new UnknownTenant(context.tenantId)
    if (!academicRoles.includes(context.profile.role)
      || context.profile.userId !== schoolActorId(context.tenantId, context.profile.role)) throw new OutsideAcademicScope()
    const fixture = changes.get(context.tenantId) ?? original
    return { fixture, view: project(context, fixture, original, school) }
  }

  return {
    async load(context, signal) {
      signal?.throwIfAborted()
      return resolve(context).view
    },
    async apply(context, action) {
      const { fixture, view } = resolve(context)
      changes.set(context.tenantId, update(fixture, view, action))
    },
  }
}

export const academicService = createAcademicService()
