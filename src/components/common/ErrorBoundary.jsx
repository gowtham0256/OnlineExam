import { Component } from 'react';
import { Button } from './Button.jsx';
import { IconAlert } from './Icons.jsx';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error) {
    console.error('ExamFlow ErrorBoundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="container"
          style={{
            minHeight: '70vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem 1rem',
          }}
        >
          <div className="card" style={{ maxWidth: 500, textAlign: 'center', padding: '2rem' }}>
            <div
              className="empty-state-icon"
              style={{ background: 'var(--color-error-soft)', color: 'var(--color-error)' }}
            >
              <IconAlert size={24} />
            </div>
            <h1 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>
              Something went wrong
            </h1>
            <p style={{ fontSize: '0.92rem', marginBottom: '1.25rem' }}>
              {this.state.errorMessage}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                onClick={() => {
                  this.setState({ hasError: false, errorMessage: '' });
                }}
              >
                Try Again
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  window.location.href = '/';
                }}
              >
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
