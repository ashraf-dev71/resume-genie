import React from 'react';

interface State { hasError: boolean; }

/** All ResumeGenie keys in this browser (raw, exactly as stored). */
function collectRawData(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('resumegenie_')) {
        const value = localStorage.getItem(key);
        if (value !== null) out[key] = value;
      }
    }
  } catch { /* storage unavailable — backup will be empty */ }
  return out;
}

/** Friendly fallback so a render error never leaves a blank page. Saved data in localStorage is untouched. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  declare props: { children: React.ReactNode };
  state: State = { hasError: false };
  static getDerivedStateFromError(): State { return { hasError: true }; }
  componentDidCatch(error: Error) { console.error('ResumeGenie error boundary:', error); }

  downloadRawBackup = () => {
    const payload = JSON.stringify(
      { app: 'resumegenie-raw-backup', exportedAt: new Date().toISOString(), localStorage: collectRawData() },
      null, 2,
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resumegenie-raw-backup.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  resetSavedData = (bn: boolean) => {
    const ok = window.confirm(bn
      ? 'সব সেভ করা তথ্য (সিভি, কভার লেটার, আইডি, সার্টিফিকেট, ব্যাজ) মুছে ফেলবেন? আগে "কাঁচা ব্যাকআপ ডাউনলোড" করে রাখলে পরে ফেরত আনা যাবে।'
      : 'Delete ALL saved data (CVs, cover letters, ID card, certificate, badges)? Download the raw backup first if you may want it back.');
    if (!ok) return;
    try {
      Object.keys(collectRawData()).forEach((key) => {
        try { localStorage.removeItem(key); } catch { /* keep going */ }
      });
    } catch { /* storage unavailable */ }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    let bn = false;
    try { bn = localStorage.getItem('resumegenie_lang_v2') === 'bn'; } catch { /* keep English */ }
    return (
 <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--rg-bg-soft)] dark:bg-[#0a1128] text-slate-900 dark:text-slate-100">
 <div role="alert" className="max-w-md text-center space-y-4">
 <div className="text-5xl" aria-hidden="true">🛠️</div>
 <h1 className="text-xl font-bold">{bn ? 'কিছু একটা সমস্যা হয়েছে' : 'Something went wrong'}</h1>
 <p className="text-sm text-slate-500 dark:text-slate-400">
            {bn
              ? 'আপনার সেভ করা সিভি, আইডি কার্ড ও সার্টিফিকেটের তথ্য এই ব্রাউজারেই নিরাপদ আছে। চালিয়ে যেতে পেজটি রিলোড করুন। সমস্যা বারবার হলে আগে কাঁচা ব্যাকআপ ডাউনলোড করে তারপর সেভ করা তথ্য রিসেট করুন।'
              : 'Your saved CV, ID card and certificate data are safe in this browser. Reload the page to continue. If this keeps happening, download the raw backup first, then reset the saved data.'}
          </p>
 <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => window.location.reload()}
 className="px-5 py-2.5 rounded-xl rg-btn-primary text-white text-sm font-semibold transition">
            {bn ? 'রিলোড করুন' : 'Reload'}
          </button>
          <button type="button" onClick={this.downloadRawBackup}
 className="px-5 py-2.5 rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] text-sm font-semibold transition">
            {bn ? 'কাঁচা ব্যাকআপ ডাউনলোড' : 'Download raw backup'}
          </button>
          <button type="button" onClick={() => this.resetSavedData(bn)}
 className="px-5 py-2.5 rounded-xl border border-red-300 dark:border-red-900 text-red-600 dark:text-red-400 text-sm font-semibold transition">
            {bn ? 'সেভ করা তথ্য রিসেট' : 'Reset saved data'}
          </button>
 </div>
        </div>
      </div>
    );
  }
}
