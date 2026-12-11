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
    let bn = false;
    try { bn = localStorage.getItem('resumegenie_lang_v2') === 'bn'; } catch { /* keep English */ }
    return (
 <div className="min-h-screen flex items-center justify-center p-6 bg-[#f7f7f5] dark:bg-[#191919] text-slate-900 dark:text-slate-100">
 <div role="alert" className="max-w-md text-center space-y-4">
 <div className="text-5xl" aria-hidden="true">🛠️</div>
 <h1 className="text-xl font-bold">{bn ? 'কিছু একটা সমস্যা হয়েছে' : 'Something went wrong'}</h1>
 <p className="text-sm text-slate-500 dark:text-slate-400">
            {bn
              ? 'আপনার সেভ করা সিভি, আইডি কার্ড ও সার্টিফিকেটের তথ্য এই ব্রাউজারেই নিরাপদ আছে। চালিয়ে যেতে পেজটি রিলোড করুন।'
              : 'Your saved CV, ID card and certificate data are safe in this browser. Reload the page to continue.'}
          </p>
          <button type="button" onClick={() => window.location.reload()}
 className="px-5 py-2.5 rounded-xl rg-btn-primary text-white text-sm font-semibold transition">
            {bn ? 'রিলোড করুন' : 'Reload'}
          </button>
        </div>
      </div>
    );
  }
}
