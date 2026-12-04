import { Component } from 'react'
import Button from './ui/Button'

/** Section 19: no blank white screen on a failed component. */
export default class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Unhandled UI error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg px-6 text-center">
          <h1 className="text-2xl font-bold text-text">Something went wrong</h1>
          <p className="max-w-md text-text-muted">
            We hit an unexpected error loading this page. Try refreshing — if it keeps happening, let us know.
          </p>
          <Button onClick={() => window.location.reload()}>Refresh page</Button>
        </div>
      )
    }
    return this.props.children
  }
}
