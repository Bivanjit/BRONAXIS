/**
 * Each entry pairs a way work leaks with the specific thing that replaces it —
 * spreadsheets are fixed by centralised data, not by "automation" in general.
 * `rotation` is the small tilt that keeps the left column visibly unsettled.
 */
export type TransformPair = {
  before: string
  after: string
  rotation: string
}

export const TRANSFORM_PAIRS: TransformPair[] = [
  { before: 'Spreadsheets', after: 'Centralized data', rotation: '-1.8deg' },
  { before: 'Manual data entry', after: 'Automated workflows', rotation: '1.4deg' },
  { before: 'Disconnected apps', after: 'Connected APIs', rotation: '-0.9deg' },
  { before: 'Repeated tasks', after: 'AI decision layers', rotation: '2.1deg' },
  { before: 'Missed follow-ups', after: 'Reliable systems', rotation: '-1.3deg' },
]
