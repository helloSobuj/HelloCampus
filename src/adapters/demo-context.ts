import type { DemoContext, DemoContextAdapter } from '../core/demo-context.ts'

export const demoTenantId = 'sample-school'

const demoContext: DemoContext = Object.freeze({
  mode: 'demo',
  tenantId: demoTenantId,
  role: 'school-admin',
})

export const demoContextAdapter: DemoContextAdapter = {
  async load() {
    return demoContext
  },
}
