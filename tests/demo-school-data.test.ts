import assert from 'node:assert/strict'
import { test } from 'node:test'
import { demoSchoolData } from '../src/adapters/demo-school-data.ts'
import { dashboardFixture, demoSchools } from '../src/adapters/school-dashboard.ts'
import { sectionRollCall } from '../src/core/academic-dashboard.ts'

test('complete school fixtures reconcile enrollment, daily attendance, payments and school relationships', () => {
  for (const school of demoSchools) {
    const data = demoSchoolData(school.id)
    const snapshot = dashboardFixture(school)
    const ids = new Set(data.students.map(({ id }) => id))
    const sectionIds = new Set(data.sections.map(({ id }) => id))
    const teacherIds = new Set(data.teachers.map(({ id }) => id))
    assert.equal(ids.size, school.enrollment)
    assert.equal(data.enrollments.length, school.enrollment)
    assert.equal(sectionIds.size, snapshot.sections)
    assert.equal(teacherIds.size, snapshot.teachers)
    assert.equal(data.teachers.filter(({ onCampus }) => onCampus).length, snapshot.onCampus)
    assert.ok(data.sections.every(({ teacherId }) => teacherIds.has(teacherId)))
    assert.ok(data.enrollments.every(({ studentId, sectionId, sessionId }) =>
      ids.has(studentId) && sectionIds.has(sectionId) && sessionId === data.session.id))
    assert.ok(data.guardians[0]!.studentIds.length >= 2)
    assert.deepEqual(new Set(data.guardians.flatMap(({ studentIds }) => studentIds)), ids)
    assert.ok(ids.has(data.studentActor.studentId))
    for (const rollCall of [...snapshot.history.current, ...snapshot.history.previous]) {
      const rows = data.attendance.filter(({ date }) => date === rollCall.date)
      assert.deepEqual(new Set(rows.map(({ studentId }) => studentId)), ids)
      assert.deepEqual(sectionRollCall(rows, rollCall.date), rollCall)
    }
    assert.equal(data.payments.reduce((sum, payment) => sum + payment.amount, 0), snapshot.fees.collected)
    assert.equal(data.invoices.reduce((sum, invoice) => sum + invoice.balance, 0), snapshot.fees.outstanding)
    assert.ok(data.invoices.some(({ paid }) => paid === 0))
    assert.ok(data.invoices.some(({ paid, balance }) => paid > 0 && balance > 0))
    assert.ok(data.invoices.some(({ balance }) => balance === 0))
    assert.equal(data.payments.length, data.invoices.filter(({ paid }) => paid > 0).length)
    const invoices = new Map(data.invoices.map((invoice) => [invoice.id, invoice]))
    for (const payment of data.payments) {
      assert.ok(payment.amount > 0)
      const invoice = invoices.get(payment.invoiceId)!
      assert.equal(payment.studentId, invoice.studentId)
      assert.equal(payment.amount + invoice.balance, invoice.amount)
    }
    for (const task of data.homework) {
      const submissions = data.submissions.filter(({ taskId }) => taskId === task.id)
      assert.equal(submissions.length, task.submitted)
      assert.ok(submissions.every(({ studentId }) => studentId.startsWith(task.sectionId + ':student:')))
    }
    assert.ok(data.library.every(({ studentId }) => ids.has(studentId)))
    assert.ok(data.lessons.every(({ teacherId, sectionId }) => teacherIds.has(teacherId) && sectionIds.has(sectionId)))
    assert.equal(data.admissions.length, snapshot.admissions)
  }
  const first = demoSchoolData('dhaka')
  const second = demoSchoolData('meghna')
  assert.ok(first.students.every(({ id }) => !second.students.some((student) => student.id === id)))
})
