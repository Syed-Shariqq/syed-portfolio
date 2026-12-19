import { Component } from 'react';
import { links, profile } from '../data/portfolio';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
    this.handleRetry = this.handleRetry.bind(this);
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Error UI is already rendered via state; avoid noisy logs in production.
  }

  handleRetry() {
    this.setState({ hasError: false });
    this.props.onRetry?.();
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.variant === 'view') {
      return (
        <div
          role="alert"
          className="flex min-h-[300px] w-full flex-col items-center justify-center gap-4 rounded-card border border-line bg-layer px-6 py-10 text-center text-fg"
        >
          <p className="type-body text-muted">This view failed to load.</p>
          <button
            type="button"
            onClick={this.handleRetry}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill border border-line bg-transparent px-5 font-mono text-[11px] uppercase tracking-[0.1em] text-fg transition-colors duration-200 ease-[var(--ease-strata)] hover:border-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Retry
          </button>
        </div>
      );
    }

    return (
      <main
        data-layer="surface"
        className="flex min-h-[100svh] flex-col items-start justify-center gap-6 bg-layer px-6 py-16 text-fg"
      >
        <p className="type-mono text-muted">FALLBACK</p>
        <h1 className="font-display text-4xl font-semibold tracking-tight">{profile.name}</h1>
        <p className="type-body text-muted">
          Something went wrong while rendering the page. You can still reach me directly below.
        </p>
        <div className="flex flex-wrap items-center gap-4 pt-2 font-mono text-xs">
          <a
            href={`mailto:${links.email}`}
            className="inline-flex min-h-[44px] items-center text-accent underline underline-offset-4"
          >
            {links.email}
          </a>
          <a
            href={links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center text-fg underline underline-offset-4"
          >
            LinkedIn
          </a>
          <a
            href={links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center text-fg underline underline-offset-4"
          >
            GitHub
          </a>
          <a
            href={links.leetcode}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center text-fg underline underline-offset-4"
          >
            LeetCode
          </a>
        </div>
      </main>
    );
  }
}
