import { Component } from 'react';

// لو أي صفحة عملت crash: نعرض شاشة بديلة بدل شاشة بيضا
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="card">
          <h1>Something went wrong</h1>
          <p className="muted">An unexpected error happened. Please reload the page.</p>
          <button onClick={() => window.location.reload()}>Reload</button>
        </div>
      );
    }
    return this.props.children;
  }
}
