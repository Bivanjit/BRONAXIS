export type ProcessStep = {
  index: string
  title: string
  description: string
  /** What the client actually receives at the end of the step. */
  artifacts: string[]
}

export const PROCESS: ProcessStep[] = [
  {
    index: '01',
    title: 'Diagnose',
    description: 'Understand the business problem and the workflow that exists today.',
    artifacts: ['Process map', 'Cost of the manual work', 'Agreed scope'],
  },
  {
    index: '02',
    title: 'Architect',
    description: 'Design the system, its integrations, data flow and automation logic.',
    artifacts: ['System diagram', 'Data contracts', 'Failure modes'],
  },
  {
    index: '03',
    title: 'Build',
    description: 'Implement, test and integrate the solution against real data.',
    artifacts: ['Working system', 'Test coverage', 'Staged rollout'],
  },
  {
    index: '04',
    title: 'Optimize',
    description: 'Monitor it in production, improve what drifts, and document the whole thing.',
    artifacts: ['Runbook', 'Logs and alerts', 'Handoff'],
  },
]
