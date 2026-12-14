import { Component } from "react";

/** Catches rendering crashes so people see a message, not a blank page. */
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("UI crashed:", error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center bg-bg px-6">
        <div className="w-full max-w-lg rounded-2xl border border-line bg-surface p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-ink">This page failed to load</h1>
          <p className="mt-2 text-ink-2">
            Something broke while drawing the page. Reloading usually fixes it. Your saved trips are
            not affected.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-lg bg-bad-soft p-3 text-left text-xs whitespace-pre-wrap text-bad">
            {String(this.state.error?.message || this.state.error)}
          </pre>
          <a
            href="/"
            className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand px-5 font-semibold text-on-brand hover:bg-brand-strong"
          >
            Back to the planner
          </a>
        </div>
      </div>
    );
  }
}
