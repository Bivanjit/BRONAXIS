export type ProcessStep = {
  index: string
  title: string
  description: string
  /** What the client actually receives at the end of the step. */
  artifacts: string[]
  /** A drawing of what the step produces, where one exists. Only Optimize hands
   *  over something you can look at; the rest hand over documents and a running
   *  system, and are left as words. */
  plate?: {
    src: string
    alt: string
    width: number
    height: number
    label: string
    note?: string
  }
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
    plate: {
      src: '/images/operations-dashboard.jpg',
      alt: 'An operations dashboard on a phone: workflow runs, integrations, task counts and uptime.',
      width: 1200,
      height: 800,
      label: 'Operations view',
      // The figures inside the render are placeholders, not results. Said out
      // loud in the caption rather than left for a visitor to assume.
      note: 'Sample data, not a client system',
    },
  },
]
