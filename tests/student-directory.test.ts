import assert from 'node:assert/strict'
import { test } from 'node:test'
import { studentDirectory } from '../src/adapters/student-directory.ts'
import { summarizeStudentDirectory } from '../src/core/student-directory.ts'
import { demoSchools } from '../src/adapters/school-dashboard.ts'

test('student directory lists demo students for each school with a reconciled summary', () => {
  for (const school of demoSchools) {
    const entries = studentDirectory(school.id)
    assert.equal(entries.length, school.enrollment)
    const summary = summarizeStudentDirectory(entries.map(({ student }) => student))
    assert.equal(summary.listed, entries.length)
    assert.equal(summary.present, school.today[0])
    assert.equal(summary.late, school.today[1])
    assert.equal(summary.present + summary.late + summary.absent, summary.listed)
    assert.equal(summary.attendanceRate, 100 * (summary.present + summary.late) / summary.listed)
    assert.ok(summary.currentAverage !== null && summary.currentAverage > 0)
  }
  assert.throws(() => studentDirectory('unknown-school'), /Unknown demo tenant/)
  assert.equal(summarizeStudentDirectory([]).attendanceRate, null)
  assert.equal(summarizeStudentDirectory([]).currentAverage, null)
})
