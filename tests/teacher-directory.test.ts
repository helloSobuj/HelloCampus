import assert from 'node:assert/strict'
import { test } from 'node:test'
import { teacherDirectory } from '../src/adapters/teacher-directory.ts'
import { summarizeTeacherDirectory } from '../src/core/teacher-directory.ts'
import { demoSchools } from '../src/adapters/school-dashboard.ts'

test('teacher directory lists demo teachers for each school with a reconciled summary', () => {
  for (const school of demoSchools) {
    const entries = teacherDirectory(school.id)
    assert.equal(entries.length, 8)
    assert.equal(entries[0]?.name, 'teacherActor')
    assert.equal(entries[0]?.lessonsToday, 3)
    assert.equal(entries[1]?.name, 'classTeacherActor')
    assert.equal(entries[1]?.lessonsToday, 1)
    assert.equal(entries[2]?.lessonsToday, 0)
    for (const entry of entries) {
      assert.ok(entry.subjects.length > 0)
      assert.ok(entry.sections.length > 0)
      assert.equal(new Set(entry.studentIds).size, entry.studentIds.length)
    }
    const summary = summarizeTeacherDirectory(entries)
    assert.equal(summary.listed, entries.length)
    assert.equal(summary.onCampus, 7)
    assert.equal(summary.classTeachers, 2)
    assert.equal(summary.lessonsToday, entries.reduce((sum, entry) => sum + entry.lessonsToday, 0))
    assert.equal(summary.studentsTaught, 24)
  }
  assert.throws(() => teacherDirectory('unknown-school'), /Unknown demo tenant/)
  assert.deepEqual(summarizeTeacherDirectory([]), {
    listed: 0, onCampus: 0, lessonsToday: 0, studentsTaught: 0, classTeachers: 0,
  })
})
