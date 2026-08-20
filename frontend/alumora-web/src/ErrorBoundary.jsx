import React from 'react';

/** Agar app crash ho toh white page ki jagah error dikhao. */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('App error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: '2rem', fontFamily: 'Segoe UI, Arial, sans-serif' }}>
          <h3 style={{ color: '#b91c1c' }}>Kuch galat ho gaya (app error)</h3>
          <pre style={{ background: '#fef2f2', padding: '1rem', borderRadius: '8px', whiteSpace: 'pre-wrap', color: '#b91c1c' }}>
            {String(this.state.error && this.state.error.message ? this.state.error.message : this.state.error)}
          </pre>
          <button
            onClick={() => { this.setState({ error: null }); window.location.reload(); }}
            style={{ padding: '8px 16px', borderRadius: '6px', border: 0, background: '#4f46e5', color: '#fff', cursor: 'pointer' }}
          >
            Try Again (Reload)
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
