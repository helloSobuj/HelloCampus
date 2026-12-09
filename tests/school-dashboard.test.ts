import assert from 'node:assert/strict'
import { test } from 'node:test'
import { demoSchools, dashboardFixture, schoolDashboardService } from '../src/adapters/school-dashboard.ts'
import { attendance, feeTotals } from '../src/core/school-dashboard.ts'
import { schoolAdminWorkspace } from '../src/adapters/demo-workspaces.ts'
import { contrast, schoolTheme } from '../src/shared/theme/theme.ts'

test('attendance, enrollment and fee totals reconcile for both school themes', () => {
  for (const school of demoSchools) {
    const data = dashboardFixture(school)
    assert.deepEqual(data.history.current.at(-1), data.today)
    assert.deepEqual(data.history.current.at(-2), data.priorDay)
    for (const day of [...data.history.current, ...data.history.previous]) {
      assert.equal(day.present + day.late + day.absent, school.enrollment)
      assert.equal(attendance(day), 100 * (day.present + day.late) / school.enrollment)
    }
    const fees = feeTotals(data.fees)
    assert.equal(fees.total, fees.collected + fees.outstanding)
    assert.equal(fees.percent, 100 * fees.collected / fees.total)
  }
  assert.equal(attendance({ date: '2026-12-07', present: 0, late: 0, absent: 0 }), null)
  assert.equal(feeTotals({ collected: 0, outstanding: 0 }).percent, null)
})

test('theme validation rejects invalid colors and ensures contrast in interactive text and the hero', () => {
  const defaults = schoolTheme()
  const custom = schoolTheme({ nav: '#eeeEEE', series: 'url(example)', accent: '#777777' })
  assert.equal(custom['--nav'], defaults['--nav'])
  assert.equal(custom['--series'], defaults['--series'])
  for (const theme of [defaults, custom, schoolTheme(demoSchools[1].colors), schoolTheme({ accent: '#112c28' })]) {
    assert.ok(contrast(theme['--accent'], theme['--on-accent']) >= 4.5)
    assert.ok(contrast(theme['--hero'], theme['--hero-accent']) >= 4.5)
    assert.ok(contrast(theme['--nav'], '#ffffff') >= 4.5)
  }
})

test('the sample service provides empty, failure and cancellable loading states', async () => {
  const context = schoolAdminWorkspace('dhaka')
  assert.equal(await schoolDashboardService.load(context, undefined, 'empty'), null)
  await assert.rejects(schoolDashboardService.load(context, undefined, 'error'), /Simulated read failure/)
  const controller = new AbortController()
  const pending = schoolDashboardService.load(context, controller.signal, 'loading')
  controller.abort()
  await assert.rejects(pending, { name: 'AbortError' })
})
