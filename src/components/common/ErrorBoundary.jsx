import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Arcadia render error:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="container page">
        <div className="empty glass" role="alert">
          <h2>Something went wrong</h2>
          <p>This screen hit an unexpected error. Your saved progress is safe.</p>
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={() => this.setState({ error: null })}>Try again</button>
            <a className="btn" href="/">Go home</a>
          </div>
        </div>
      </div>
    );
  }
}
