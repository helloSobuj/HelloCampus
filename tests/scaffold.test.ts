import assert from 'node:assert/strict'
import { test } from 'node:test'
import { demoContextAdapter, demoTenantId } from '../src/adapters/demo-context.ts'
import { messages } from '../src/shared/messages.ts'

test('the demo adapter supplies a synthetic school and role', async () => {
  assert.deepEqual(await demoContextAdapter.load(), {
    mode: 'demo',
    tenantId: demoTenantId,
    role: 'school-admin',
  })
})

test('both scaffold languages supply every visible message', () => {
  assert.deepEqual(Object.keys(messages.en).sort(), Object.keys(messages.bn).sort())
  for (const copy of Object.values(messages)) {
    assert.ok(Object.values(copy).every((message) => message.trim().length > 0))
  }
})
