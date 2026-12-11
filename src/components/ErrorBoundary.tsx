import React from 'react';

interface State { hasError: boolean; }

/** Friendly fallback so a render error never leaves a blank page. Saved data in localStorage is untouched. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  declare props: { children: React.ReactNode };
  state: State = { hasError: false };
  static getDerivedStateFromError(): State { return { hasError: true }; }
  componentDidCatch(error: Error) { console.error('ResumeGenie error boundary:', error); }
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <div role="alert" className="max-w-md text-center space-y-4">
          <div className="text-5xl" aria-hidden="true">🛠️</div>
          <h1 className="text-xl font-bold">Something went wrong / কিছু একটা সমস্যা হয়েছে</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Your saved CV, ID card and certificate data are safe in this browser. Reload the page to continue.
            <span className="block mt-1">আপনার সেভ করা তথ্য এই ব্রাউজারেই নিরাপদ আছে। পেজটি রিলোড করুন।</span>
          </p>
          <button type="button" onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition">
            Reload / রিলোড করুন
          </button>
        </div>
      </div>
    );
  }
}
