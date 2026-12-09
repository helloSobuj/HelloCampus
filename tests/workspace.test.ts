import assert from 'node:assert/strict'
import { test } from 'node:test'
import { providerWorkspace, resolveSchoolWorkspace, schoolAdminWorkspace } from '../src/adapters/demo-workspaces.ts'
import { months, pluginUsage, providerDashboardService, sampleRegistration } from '../src/adapters/provider-dashboard.ts'
import { schoolDashboardService } from '../src/adapters/school-dashboard.ts'
import { planIds, plans, registrationHistory, summarizeProvider } from '../src/core/provider-dashboard.ts'
import { dashboardKey } from '../src/core/workspace.ts'
import { resources } from '../src/shared/i18n/resources.ts'

test('workspace resolution rejects unknown contexts and isolates cache keys by workspace, actor and role', async () => {
  assert.deepEqual(resolveSchoolWorkspace('unknown-role', 'dhaka'), { status: 'unknown-role' })
  assert.deepEqual(resolveSchoolWorkspace('super-admin', 'dhaka'), { status: 'unknown-role' })
  assert.deepEqual(resolveSchoolWorkspace('school-admin', 'missing'), { status: 'unknown-tenant', role: 'school-admin' })
  const school = schoolAdminWorkspace('dhaka')
  const teacher = resolveSchoolWorkspace('teacher', 'dhaka')
  assert.equal(teacher.status, 'ready')
  if (teacher.status !== 'ready') throw new Error('Teacher fixture missing')
  const keys = [school, teacher.context, schoolAdminWorkspace('meghna'), providerWorkspace,
    { ...school, profile: { ...school.profile, userId: 'different-demo-user' } }].map(dashboardKey)
  assert.equal(new Set(keys.map((key) => JSON.stringify(key))).size, keys.length)
  await assert.rejects(schoolDashboardService.load({ ...school, tenantId: 'missing' }), { name: 'UnknownTenant' })
  const dhaka = await schoolDashboardService.load(school)
  const meghna = await schoolDashboardService.load(schoolAdminWorkspace('meghna'))
  assert.notDeepEqual(dhaka?.activities, meghna?.activities)
  assert.notDeepEqual(dhaka?.events, meghna?.events)
})

test('provider overview and growth reconcile before and after simulated registration', async () => {
  const data = await providerDashboardService.load(providerWorkspace)
  const totals = summarizeProvider(data.schools)
  assert.equal(totals.total, totals.active + totals.inactive)
  assert.equal(totals.active, planIds.reduce((sum, id) => sum + totals.distribution[id], 0))
  assert.equal(totals.mrr, planIds.reduce((sum, id) => sum + totals.distribution[id] * plans[id].monthly, 0))
  assert.equal(totals.students, data.schools.reduce((sum, school) => sum + school.students, 0))
  assert.equal(totals.users, data.schools.reduce((sum, school) => sum + school.users, 0))
  const history = registrationHistory(data.schools, months)
  assert.equal(history.at(-1)?.cumulative, totals.total)
  assert.equal(history.reduce((sum, period) => sum + period.onboarded, 0), totals.total)
  assert.ok(pluginUsage(data.schools).every(({ enabled, actions }) => enabled <= totals.active && actions >= enabled))
  const added = sampleRegistration(data.schools, data.date)
  assert.ok(!data.schools.some((school) => school.id === added.id))
  const updated = [...data.schools, added]
  const next = summarizeProvider(updated)
  assert.equal(next.active, totals.active + 1)
  assert.equal(next.mrr, totals.mrr)
  assert.equal(registrationHistory(updated, months).at(-1)?.cumulative, next.total)
})

test('each translation key has both languages and matching interpolation parameters', () => {
  const placeholders = (copy: string) => [...copy.matchAll(/\{\w+\}/g)].map(([key]) => key).sort()
  for (const [key, [en, bn]] of Object.entries(resources)) {
    assert.ok(en.trim() && bn.trim(), key)
    assert.deepEqual(placeholders(en), placeholders(bn), key)
  }
})
