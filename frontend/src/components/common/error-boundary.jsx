import { Component } from 'react'
import { Link } from 'react-router-dom'
import { ErrorState } from '@/components/common/states.jsx'
import { Button } from '@/components/ui/button.jsx'

export class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed)
      return (
        <main className="mx-auto max-w-lg space-y-5 p-8">
          <ErrorState
            description="This page could not be displayed. Reload it to try again."
            onRetry={() => window.location.reload()}
          />
          <Button variant="ghost" asChild>
            <Link to="/">Back to home</Link>
          </Button>
        </main>
      )
    return this.props.children
  }
}
