import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { AlertCircle, Loader2, Lock } from 'lucide-react';
import { auth, googleAuthProvider } from '../lib/firebase';
import { WorkspaceVisual } from './WorkspaceVisual';

interface LoginPageProps {
  onOpenSettings?: () => void;
}

export function LoginPage({}: LoginPageProps) {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGoogleSignIn() {
    setError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('auth/popup-closed-by-user')) {
        setError('Sign-in was cancelled before completing. Click below to try again.');
      } else if (message.includes('auth/popup-blocked')) {
        setError('Pop-up was blocked by your browser. Allow pop-ups for this site and retry.');
      } else if (message.includes('auth/unauthorized-domain')) {
        setError(
          'This domain is not yet authorized in Authentication settings. Add it under Authorized Domains.'
        );
      } else {
        setError('Unable to sign in right now. Please try again in a moment.');
      }
    } finally {
      setIsSigningIn(false);
    }
  }

  return (
    <div className="relative min-h-screen text-[#102817] flex flex-col overflow-hidden">
      {/* Subtle atmospheric botanical silhouette behind frosted glass */}
      <svg
        viewBox="0 0 1200 800"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full opacity-45 blur-[5px]"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M590 800C596 580 612 340 652 20"
          stroke="#75947A"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M604 540C470 500 350 420 260 300C390 290 520 380 604 540Z"
          fill="#75947A"
          fillOpacity="0.45"
        />
        <path
          d="M618 460C740 430 870 350 960 220C830 220 700 310 618 460Z"
          fill="#638368"
          fillOpacity="0.42"
        />
        <path
          d="M630 280C500 230 390 140 330 30C460 40 565 140 630 280Z"
          fill="#5B7B60"
          fillOpacity="0.48"
        />
        <path
          d="M642 210C750 155 855 80 935 -10C810 10 710 95 642 210Z"
          fill="#7F9D83"
          fillOpacity="0.38"
        />
      </svg>

      <header className="relative z-10 bg-[#F7FAF6]/85 backdrop-blur-md border-b border-[#123C1F]/12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <div className="flex items-center gap-2.5 shrink-0">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="24" height="24" rx="7" fill="#123C1F" />
              <path
                d="M7 16.5C7 11.5 11 7.5 17 7C16.5 13 12.5 16.5 7 16.5Z"
                fill="#EDF4ED"
              />
              <path
                d="M7 16.5L13.5 10.5"
                stroke="#123C1F"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <span className="text-lg font-bold tracking-tight text-[#0E351A] whitespace-nowrap shrink-0">
              PersonaX
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs font-medium text-[#4A5F4F] whitespace-nowrap shrink-0">
              Search-Grounded Market Research
            </span>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 flex-1 flex items-center justify-center px-4 py-10 sm:py-14 outline-none"
      >
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-stretch">
          <section className="bg-white/82 backdrop-blur-md border border-[#123C1F]/14 rounded-2xl p-7 sm:p-8 shadow-[0_2px_8px_rgba(18,60,31,0.04),0_16px_36px_rgba(18,60,31,0.06)] flex flex-col justify-between">
            <div>
              <div className="mb-6 rounded-2xl overflow-hidden border border-[#123C1F]/15 bg-gradient-to-br from-[#DCE6DC] via-[#EAF0E9] to-[#F6F5EE] p-5 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#123C1F] flex items-center justify-center shrink-0 shadow-md">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <rect width="24" height="24" rx="6" fill="#123C1F" />
                      <path d="M7 16.5C7 11.5 11 7.5 17 7C16.5 13 12.5 16.5 7 16.5Z" fill="#EDF4ED" />
                      <path d="M7 16.5L13.5 10.5" stroke="#123C1F" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#174C28] tracking-wide uppercase">
                      PersonaX 2D Intelligence Scout
                    </p>
                    <h2 className="text-base font-bold text-[#0E351A] tracking-tight">
                      Autonomous B2B Market Research &amp; Target Company Scraper
                    </h2>
                    <p className="text-xs text-[#344939] mt-0.5">
                      Mapping ideal buyer personas, pain points, and verified company contacts across 43+ public ecosystems.
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-xs font-semibold text-[#174C28] tracking-wide">
                Customer Intelligence Workspace
              </p>
              <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#0E351A] tracking-tight text-balance">
                Map your Ideal Customer Profile from real customer evidence
              </h1>
              <p className="mt-2.5 text-sm text-[#344939] leading-relaxed">
                Enter your product website, pricing structure, and 3–5 existing customers. Live web research analyzes your market footprint and saves every profile to your workspace.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="bg-[#EDF3ED]/70 border border-[#123C1F]/12 rounded-xl p-3.5 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-7 h-7 rounded-lg bg-[#123C1F]/10 flex items-center justify-center text-[#123C1F]">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
                    </span>
                    <h3 className="text-xs font-bold text-[#0E351A]">43+ Platform Sweeps</h3>
                  </div>
                  <p className="text-xs text-[#344939] leading-relaxed">
                    Scrapes LinkedIn, Apollo, G2, Crunchbase, GitHub &amp; local directories in parallel.
                  </p>
                </div>

                <div className="bg-[#EDF3ED]/70 border border-[#123C1F]/12 rounded-xl p-3.5 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-7 h-7 rounded-lg bg-[#123C1F]/10 flex items-center justify-center text-[#123C1F]">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>
                    </span>
                    <h3 className="text-xs font-bold text-[#0E351A]">Technographic Profiling</h3>
                  </div>
                  <p className="text-xs text-[#344939] leading-relaxed">
                    Automatically detects web frameworks, infrastructure, and analytics on target sites.
                  </p>
                </div>

                <div className="bg-[#EDF3ED]/70 border border-[#123C1F]/12 rounded-xl p-3.5 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-7 h-7 rounded-lg bg-[#123C1F]/10 flex items-center justify-center text-[#123C1F]">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                    </span>
                    <h3 className="text-xs font-bold text-[#0E351A]">Verified Contact Lookup</h3>
                  </div>
                  <p className="text-xs text-[#344939] leading-relaxed">
                    Surfaces direct contact emails, phone numbers, and outreach response notes.
                  </p>
                </div>

                <div className="bg-[#EDF3ED]/70 border border-[#123C1F]/12 rounded-xl p-3.5 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-7 h-7 rounded-lg bg-[#123C1F]/10 flex items-center justify-center text-[#123C1F]">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
                    </span>
                    <h3 className="text-xs font-bold text-[#0E351A]">Instant CSV Export</h3>
                  </div>
                  <p className="text-xs text-[#344939] leading-relaxed">
                    Download complete prospect intelligence data tables and persona reports instantly.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="login-heading"
            className="order-first lg:order-last bg-white/85 backdrop-blur-md border border-[#123C1F]/14 rounded-2xl p-7 sm:p-8 shadow-[0_2px_8px_rgba(18,60,31,0.04),0_16px_36px_rgba(18,60,31,0.06)] flex flex-col justify-center"
          >
            <div className="inline-flex items-center gap-2 text-[#344939] text-xs font-semibold mb-4">
              <Lock className="w-3.5 h-3.5 text-[#174C28] shrink-0" aria-hidden="true" />
              <span>Workspace Sign-In</span>
            </div>

            <h2
              id="login-heading"
              className="text-2xl font-bold text-[#0E351A] tracking-tight"
            >
              Sign in to continue
            </h2>
            <p className="mt-2 text-sm text-[#344939] leading-relaxed">
              Sign in with your Google account to generate ICPs, research customer footprints, and save your analyses.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-300 bg-red-50 p-3.5 flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs font-medium text-red-900 leading-relaxed">{error}</p>
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleGoogleSignIn()}
              disabled={isSigningIn}
              className="mt-6 w-full inline-flex items-center justify-center gap-3 rounded-xl bg-[#123C1F] hover:bg-[#0A2914] disabled:bg-[#123C1F]/70 disabled:cursor-not-allowed text-white text-sm font-semibold px-4 py-3.5 min-h-[48px] transition-colors whitespace-nowrap shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123C1F] focus-visible:ring-offset-2"
            >
              {isSigningIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="shrink-0 rounded-full bg-white p-0.5"
                  >
                    <path
                      fill="#EA4335"
                      d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
                    />
                    <path
                      fill="#34A853"
                      d="M3.7 7.6l3.2 2.3C7.8 8 9.7 6.6 12 6.6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 8.3 2.5 5.2 4.6 3.7 7.6z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M12 21.5c2.5 0 4.6-.8 6.2-2.3l-2.9-2.4c-.8.5-1.8.9-3.3.9-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5C4.7 19.3 8.1 21.5 12 21.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M21.1 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.4-1.1 2.4-2.2 3.1l2.9 2.4c1.7-1.6 2.9-4 2.9-7.8z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            <div className="mt-6 pt-5 border-t border-[#123C1F]/10">
              <p className="text-xs text-[#4A5F4F] leading-relaxed">
                Your product profiles, customer notes, and generated personas stay isolated to your private account.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
