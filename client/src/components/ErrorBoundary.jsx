import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('UI error:', error, info)
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <main className="status-page">
        <h1>Something went wrong</h1>
        <p>An unexpected error occurred. Please refresh the page.</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.assign('/')}>
          Back to home
        </button>
      </main>
    )
  }
}
