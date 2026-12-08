export interface DemoContext {
  readonly mode: 'demo'
  readonly tenantId: string
  readonly role: 'school-admin'
}

export interface DemoContextAdapter {
  load(): Promise<DemoContext>
}
