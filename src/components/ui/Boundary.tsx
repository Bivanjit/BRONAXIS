import { Component, type ReactNode } from 'react'

/**
 * Guards optional enhancements. If the 3D layer cannot initialise — no WebGL,
 * a lost context, a blocked chunk — the page keeps its static fallback instead
 * of unmounting the tree.
 */
export class Boundary extends Component<
  { fallback?: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state: { failed: boolean } = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    if (import.meta.env.DEV) console.error(error)
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children
  }
}
