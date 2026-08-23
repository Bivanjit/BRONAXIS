import type { SchematicSpec } from '../components/ui/Schematic'
import { FEATURED_REPO } from './site'

export type Project = {
  id: string
  title: string
  /** Honest provenance. Nothing here is presented as a client outcome. */
  status: string
  summary: string
  stack: string[]
  schematic: SchematicSpec
  link?: { label: string; href: string }
  featured?: boolean
}

export const PROJECTS: Project[] = [
  {
    id: 'ai-ops-triage',
    title: 'AI Operations Request Triage & Routing',
    status: 'Open source · Prototype / Demonstration',
    summary:
      'Incoming operational requests are normalised, classified by an LLM, then routed to the queue that owns them — with the reasoning kept as a reviewable decision trail rather than a black box.',
    stack: ['Python', 'LLM classification', 'Rule fallbacks', 'Queue routing', 'Audit trail'],
    featured: true,
    link: { label: 'View on GitHub', href: FEATURED_REPO },
    schematic: {
      description:
        'Three request sources feed a normaliser, which passes into an LLM classifier. The classifier routes to three owner queues, and every decision is written to an audit store.',
      nodes: [
        { id: 'email', x: 7, y: 13, kind: 'source', label: 'Email' },
        { id: 'form', x: 7, y: 31, kind: 'source', label: 'Form' },
        { id: 'api', x: 7, y: 49, kind: 'source', label: 'API' },
        { id: 'normalise', x: 25, y: 31, kind: 'gate', label: 'Normalise' },
        { id: 'classify', x: 45, y: 31, kind: 'ai', label: 'Classify' },
        { id: 'q1', x: 68, y: 11, kind: 'worker', label: 'Support' },
        { id: 'q2', x: 68, y: 31, kind: 'worker', label: 'Billing' },
        { id: 'q3', x: 68, y: 51, kind: 'worker', label: 'Engineering' },
        { id: 'audit', x: 91, y: 31, kind: 'store', label: 'Audit log' },
      ],
      edges: [
        { from: 'email', to: 'normalise' },
        { from: 'form', to: 'normalise' },
        { from: 'api', to: 'normalise' },
        { from: 'normalise', to: 'classify' },
        { from: 'classify', to: 'q1' },
        { from: 'classify', to: 'q2' },
        { from: 'classify', to: 'q3' },
        { from: 'q1', to: 'audit' },
        { from: 'q2', to: 'audit' },
        { from: 'q3', to: 'audit' },
      ],
    },
  },
  {
    id: 'automation-workflows',
    title: 'AI Automation Workflows',
    status: 'Prototype / Demonstration',
    summary:
      'Inbound email and form submissions are parsed into structured fields, validated against the CRM schema, then written with retries and a dead-letter path for anything ambiguous.',
    stack: ['n8n', 'Webhooks', 'LLM extraction', 'Schema validation', 'CRM API'],
    schematic: {
      description:
        'Email and form sources enter a webhook, an extraction step, and a validation gate that writes to the CRM and a log store, with a retry path back to the webhook.',
      nodes: [
        { id: 'inbox', x: 8, y: 18, kind: 'source' },
        { id: 'forms', x: 8, y: 44, kind: 'source' },
        { id: 'hook', x: 27, y: 31, kind: 'gate' },
        { id: 'extract', x: 47, y: 31, kind: 'ai' },
        { id: 'validate', x: 66, y: 31, kind: 'gate' },
        { id: 'crm', x: 88, y: 17, kind: 'app' },
        { id: 'log', x: 88, y: 46, kind: 'store' },
      ],
      edges: [
        { from: 'inbox', to: 'hook' },
        { from: 'forms', to: 'hook' },
        { from: 'hook', to: 'extract' },
        { from: 'extract', to: 'validate' },
        { from: 'validate', to: 'crm' },
        { from: 'validate', to: 'log' },
        { from: 'validate', to: 'hook', via: 58, dashed: true },
      ],
    },
  },
  {
    id: 'fullstack-app',
    title: 'Full-Stack Web Application',
    status: 'Prototype / Demonstration',
    summary:
      'A dashboard application with session authentication, role-based access and a REST API over a relational database, plus a worker for scheduled jobs.',
    stack: ['React', 'TypeScript', 'Node', 'PostgreSQL', 'Role-based auth'],
    schematic: {
      description:
        'A client passes through authentication into a REST API, which reads and writes a database, dispatches background jobs, and serves an admin dashboard.',
      nodes: [
        { id: 'client', x: 9, y: 31, kind: 'app' },
        { id: 'auth', x: 29, y: 31, kind: 'gate' },
        { id: 'api', x: 48, y: 31, kind: 'worker' },
        { id: 'db', x: 70, y: 14, kind: 'store' },
        { id: 'jobs', x: 70, y: 48, kind: 'worker' },
        { id: 'admin', x: 90, y: 31, kind: 'app' },
      ],
      edges: [
        { from: 'client', to: 'auth' },
        { from: 'auth', to: 'api' },
        { from: 'api', to: 'db' },
        { from: 'api', to: 'jobs' },
        { from: 'jobs', to: 'db' },
        { from: 'api', to: 'admin' },
      ],
    },
  },
  {
    id: 'lead-system',
    title: 'Lead Generation System',
    status: 'Prototype / Demonstration',
    summary:
      'Prospect lists are enriched, scored for fit, then filtered before anything is sent — suppression is checked first so outreach never reaches an excluded contact.',
    stack: ['Enrichment APIs', 'Fit scoring', 'Suppression list', 'Sequencing', 'CRM pipeline'],
    schematic: {
      description:
        'Three prospect sources are enriched, scored, and passed through a fit filter into a sequencer and a suppression store before landing in the CRM.',
      nodes: [
        { id: 's1', x: 7, y: 14, kind: 'source' },
        { id: 's2', x: 7, y: 31, kind: 'source' },
        { id: 's3', x: 7, y: 48, kind: 'source' },
        { id: 'enrich', x: 26, y: 31, kind: 'gate' },
        { id: 'score', x: 45, y: 31, kind: 'ai' },
        { id: 'fit', x: 63, y: 31, kind: 'gate' },
        { id: 'sequence', x: 81, y: 17, kind: 'worker' },
        { id: 'suppress', x: 81, y: 47, kind: 'store' },
        { id: 'crm', x: 95, y: 31, kind: 'app' },
      ],
      edges: [
        { from: 's1', to: 'enrich' },
        { from: 's2', to: 'enrich' },
        { from: 's3', to: 'enrich' },
        { from: 'enrich', to: 'score' },
        { from: 'score', to: 'fit' },
        { from: 'fit', to: 'sequence' },
        { from: 'fit', to: 'suppress' },
        { from: 'sequence', to: 'crm' },
      ],
    },
  },
]
