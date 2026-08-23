export type Principle = {
  term: string
  detail: string
}

export const PRINCIPLES: Principle[] = [
  {
    term: 'Business-first engineering',
    detail: 'Work starts from the cost of the problem, not from a preference for a particular tool.',
  },
  {
    term: 'Automation that solves real problems',
    detail: 'Every workflow we ship replaces a task somebody was doing by hand.',
  },
  {
    term: 'AI where it earns its place',
    detail: 'Models handle language and judgement. Anything deterministic stays a rule you can read.',
  },
  {
    term: 'Clean integrations',
    detail: 'Documented contracts between systems, with versioned payloads and explicit error paths.',
  },
  {
    term: 'Maintainable systems',
    detail: 'Typed boundaries, small modules, and logs that answer questions without a debugger.',
  },
  {
    term: 'Security-conscious implementation',
    detail: 'Least-privilege credentials, secrets kept out of source control, input validated at the edge.',
  },
  {
    term: 'Documentation and handoff',
    detail: 'You get the architecture notes, the runbook and the access. Nothing depends on us staying.',
  },
]
