import type { ServiceGlyph } from '../components/ui/Glyphs'
import { AUTHORIZATION_NOTICE } from './site'

export type Service = {
  /** Also the value submitted by the contact form's service field. */
  id: string
  title: string
  summary: string
  capabilities: string[]
  glyph: ServiceGlyph
  notice?: string
}

export const SERVICES: Service[] = [
  {
    id: 'ai-automation',
    title: 'AI Automation',
    summary:
      'Workflows that run without a person in the loop, with a model involved only where judgement is actually needed.',
    capabilities: [
      'n8n & Make',
      'LLM integrations',
      'CRM automation',
      'Intelligent routing',
      'Internal AI tools',
    ],
    glyph: 'routing',
  },
  {
    id: 'web-development',
    title: 'Web Development',
    summary: 'Frontends and backends built to be handed over: typed, tested and documented.',
    capabilities: [
      'Frontend',
      'Backend',
      'REST APIs',
      'Databases',
      'Authentication',
      'Dashboards',
      'Business web apps',
    ],
    glyph: 'stack',
  },
  {
    id: 'security-testing',
    title: 'Website Vulnerability Testing',
    summary:
      'Authorized assessments that find real issues, rank them by impact, and explain exactly how to fix them.',
    capabilities: [
      'Authorized assessments',
      'Vulnerability discovery',
      'Security review',
      'Remediation reports',
    ],
    glyph: 'perimeter',
    notice: AUTHORIZATION_NOTICE,
  },
  {
    id: 'app-development',
    title: 'App Development',
    summary: 'Web and internal applications shaped around the work a team already does every day.',
    capabilities: ['Web apps', 'Internal tools', 'Automation dashboards', 'AI-powered applications'],
    glyph: 'appShell',
  },
  {
    id: 'lead-generation',
    title: 'Lead Generation',
    summary: 'Research, enrichment and outreach infrastructure that keeps a pipeline fed and qualified.',
    capabilities: [
      'Prospect research',
      'Lead qualification',
      'Enrichment',
      'Outreach infrastructure',
      'CRM pipelines',
    ],
    glyph: 'funnel',
  },
  {
    id: 'digital-systems',
    title: 'Custom Digital Systems',
    summary:
      'The connective tissue between tools: integrations, orchestration and data processing built for your stack.',
    capabilities: [
      'API integrations',
      'Internal tools',
      'Workflow orchestration',
      'Data processing',
      'Custom automation',
    ],
    glyph: 'circuit',
  },
]
