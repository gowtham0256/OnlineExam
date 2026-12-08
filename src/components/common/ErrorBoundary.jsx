import { Component } from 'react';
import { Button } from './Button.jsx';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unable to load this view. Please try again.',
    };
  }

  componentDidCatch(error) {
    console.error('ExamFlow ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="centered-page">
          <div className="card centered-card">
            <h1 className="page-title">Unable to load this page</h1>
            <p className="text-muted" style={{ marginBottom: '1.15rem' }}>
              {this.state.errorMessage}
            </p>
            <div className="row-wrap" style={{ justifyContent: 'center' }}>
              <Button onClick={() => this.setState({ hasError: false, errorMessage: '' })}>
                Try Again
              </Button>
              <Button variant="secondary" onClick={() => { window.location.href = '/'; }}>
                Return Home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
