import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createAcademicService } from '../src/adapters/academic-dashboard.ts'
import { resolveSchoolWorkspace } from '../src/adapters/demo-workspaces.ts'
import { attendance } from '../src/core/school-dashboard.ts'
import { homeworkCompletion, isAcademicWorkspace, sectionRollCall } from '../src/core/academic-dashboard.ts'
import type { AcademicRole } from '../src/core/academic-dashboard.ts'

function context(role: AcademicRole, tenantId = 'dhaka') {
  const result = resolveSchoolWorkspace(role, tenantId)
  assert.ok(result.status === 'ready' && isAcademicWorkspace(result.context))
  return result.context
}

test('academic projections reconcile shared sections and exclude unrelated students and tasks', async () => {
  const service = createAcademicService()
  const teacher = await service.load(context('teacher'))
  const mentor = await service.load(context('class-teacher'))
  const principal = await service.load(context('principal'))
  assert.ok(teacher.role === 'teacher' && mentor.role === 'class-teacher' && principal.role === 'principal')
  assert.equal(teacher.sections.length, 2)
  assert.equal(principal.comparison.length, 3)
  assert.equal(teacher.lessons.filter((lesson) => lesson.startsAt.startsWith(teacher.date)).length, 3)
  assert.ok(teacher.tasks.every((task) => teacher.lessons.some((lesson) => lesson.subject === task.subject && lesson.sectionId === task.sectionId)))
  assert.ok(teacher.students.every((student) => !('results' in student)))
  assert.equal(mentor.students.length, 8)
  assert.ok(mentor.students.every((student) => student.sectionId === mentor.section.id))
  assert.ok(mentor.agenda.every((item) => !item.sectionId || item.sectionId === mentor.section.id))
  assert.ok(mentor.homework.every((item) => item.sectionId === mentor.section.id))
  assert.ok(mentor.leave.every((item) => mentor.students.some(({ id }) => id === item.studentId)))
  const principalSection = principal.comparison.find(({ section }) => section.id === mentor.section.id)
  const teacherRoster = teacher.students.filter((student) => student.sectionId === mentor.section.id)
  assert.deepEqual(principalSection?.rollCall, sectionRollCall(teacherRoster, teacher.date))
  assert.deepEqual(sectionRollCall(mentor.students, mentor.date), { date: '2026-12-07', present: 5, late: 1, absent: 2 })
  assert.equal(homeworkCompletion(mentor.homework).submitted, 13)
  assert.equal(principal.schoolAttendance.present + principal.schoolAttendance.late + principal.schoolAttendance.absent, 1248)
  assert.equal(principal.fees.collected, 486000)
})

test('attendance simulation reconciles all academic roles and leaves the other tenant untouched', async () => {
  const service = createAcademicService()
  const teacherContext = context('teacher')
  const principalContext = context('principal')
  const mentorContext = context('class-teacher')
  const otherContext = context('class-teacher', 'meghna')
  const before = await service.load(mentorContext)
  const otherBefore = await service.load(otherContext)
  assert.ok(before.role === 'class-teacher' && otherBefore.role === 'class-teacher')
  const beforePrincipal = await service.load(principalContext)
  assert.ok(beforePrincipal.role === 'principal')
  const absent = before.students.find((student) => student.status === 'absent')
  assert.ok(absent)
  await service.apply(teacherContext, { kind: 'roll-call', sectionId: before.section.id, entries: before.students.map(({ id, status }) => ({
    studentId: id, status: id === absent.id ? 'present' : status,
  })) })
  const updated = await service.load(mentorContext)
  const principal = await service.load(principalContext)
  assert.ok(updated.role === 'class-teacher' && principal.role === 'principal')
  assert.equal(updated.students.find(({ id }) => id === absent.id)?.status, 'present')
  assert.equal(principal.schoolAttendance.present, beforePrincipal.schoolAttendance.present + 1)
  assert.ok((attendance(principal.schoolAttendance) ?? 0) > (attendance(beforePrincipal.schoolAttendance) ?? 0))
  assert.deepEqual(await service.load(otherContext), otherBefore)
  assert.ok(before.students.every(({ id }) => otherBefore.students.every((student) => student.id !== id)))
})

test('academic mutations reject forged scope and keep demo approvals and drafts local', async () => {
  const service = createAcademicService()
  const teacherContext = context('teacher'), mentorContext = context('class-teacher'), principalContext = context('principal')
  const teacher = await service.load(teacherContext)
  const mentor = await service.load(mentorContext)
  const principal = await service.load(principalContext)
  assert.ok(teacher.role === 'teacher' && mentor.role === 'class-teacher' && principal.role === 'principal')
  const otherClass = teacher.sections.find(({ id }) => id !== mentor.section.id)
  const assignment = teacher.tasks[0], approval = principal.approvals[0], leave = mentor.leave[0], student = mentor.students[0]
  assert.ok(otherClass && assignment && approval && leave && student)
  await assert.rejects(service.apply(mentorContext, {
    kind: 'roll-call', sectionId: otherClass.id,
    entries: teacher.students.filter(({ sectionId }) => sectionId === otherClass.id).map(({ id }) => ({ studentId: id, status: 'present' })),
  }), { name: 'OutsideAcademicScope' })
  await assert.rejects(service.apply(teacherContext, { kind: 'approve', id: approval.id }), { name: 'OutsideAcademicScope' })
  await assert.rejects(service.apply(mentorContext, { kind: 'review-task', id: assignment.id }), { name: 'OutsideAcademicScope' })
  await assert.rejects(service.apply(context('class-teacher', 'meghna'), { kind: 'draft', studentId: student.id, template: 'attendanceDraft' }), { name: 'OutsideAcademicScope' })
  await assert.rejects(service.load({ ...teacherContext, tenantId: 'invalid' }), { name: 'UnknownTenant' })

  await service.apply(teacherContext, { kind: 'review-task', id: assignment.id })
  await service.apply(principalContext, { kind: 'approve', id: approval.id })
  await service.apply(mentorContext, { kind: 'leave', id: leave.id })
  await service.apply(mentorContext, { kind: 'draft', studentId: student.id, template: 'homeworkDraft' })
  const reviewed = await service.load(teacherContext), approved = await service.load(principalContext), drafted = await service.load(mentorContext)
  assert.ok(reviewed.role === 'teacher' && approved.role === 'principal' && drafted.role === 'class-teacher')
  assert.equal(reviewed.tasks.find(({ id }) => id === assignment.id)?.pending, 0)
  assert.equal(approved.approvals.find(({ id }) => id === approval.id)?.approved, true)
  assert.equal(drafted.leave.find(({ id }) => id === leave.id)?.approved, true)
  assert.equal(drafted.drafts[student.id], 'homeworkDraft')
  assert.equal(homeworkCompletion(drafted.homework).submitted, 13)
})
