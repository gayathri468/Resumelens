import React, { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { ArrowRight, FileText, Scale, ShieldCheck, Layers } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';

export function SignInScreen() {
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');
  const [imageFailed, setImageFailed] = useState(false);

  const handleSignIn = async () => {
    setSigningIn(true);
    setError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete sign-in.';
      if (!msg.includes('popup-closed-by-user')) {
        setError(msg);
      }
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] grid grid-cols-1 lg:grid-cols-12 items-stretch">
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-between p-8 sm:p-12 lg:p-16 bg-white border-b lg:border-b-0 lg:border-r border-[#E4E7EC]">
        <div className="flex items-center justify-between">
          <span className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap">
            HireWise AI
          </span>
          <span className="text-xs text-[#64748B] whitespace-nowrap">Recruitment Screening</span>
        </div>

        <div className="my-12 lg:my-0 max-w-md">
          <p className="text-xs font-medium text-[#1E40AF] tracking-wide mb-4">
            Human-reviewed candidate evaluation
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0F172A] leading-[1.15] mb-5">
            Structured resume screening built for fair hiring decisions.
          </h1>
          <p className="text-[15px] text-[#475569] leading-relaxed mb-8">
            Parse PDF and DOCX resumes into structured candidate profiles, compare applicants
            against weighted job rubrics, inspect step-by-step AI reasoning traces, and record
            audited human shortlisting decisions.
          </p>

          <button
            type="button"
            onClick={handleSignIn}
            disabled={signingIn}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-3 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {error && (
            <p className="mt-4 text-sm text-[#B91C1C]" role="alert">
              {error}
            </p>
          )}

          <div className="mt-12 pt-8 border-t border-[#E4E7EC] grid grid-cols-2 gap-x-6 gap-y-5">
            <div>
              <div className="flex items-center gap-2 text-[#0F172A] text-sm font-medium mb-1">
                <FileText className="w-4 h-4 text-[#1E40AF]" />
                <span>PDF &amp; DOCX Parsing</span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Structured extraction of skills, experience, education, and citations.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#0F172A] text-sm font-medium mb-1">
                <Layers className="w-4 h-4 text-[#1E40AF]" />
                <span>4-Stage Agent Graph</span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Decompose, match evidence, audit fairness, and synthesize briefs.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#0F172A] text-sm font-medium mb-1">
                <Scale className="w-4 h-4 text-[#1E40AF]" />
                <span>Blind Review Mode</span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Mask names, contacts, and schools during screening and comparison.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#0F172A] text-sm font-medium mb-1">
                <ShieldCheck className="w-4 h-4 text-[#1E40AF]" />
                <span>Audited Persistence</span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Every shortlisting decision is logged under your private workspace.
              </p>
            </div>
          </div>
        </div>

        <div className="text-xs text-[#64748B] flex items-center gap-2">
          <span>AI-assisted decision support</span>
          <span aria-hidden="true">·</span>
          <span>Recruiters make final hiring decisions</span>
        </div>
      </div>

      <div className="lg:col-span-6 xl:col-span-7 relative min-h-[320px] lg:min-h-screen overflow-hidden bg-[#0F172A]">
        {!imageFailed ? (
          <img
            src="/src/assets/images/hirewise_signin_editorial_1798017787140.jpg"
            alt="Architectural glass conference room representing calm, structured recruitment review"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#1E3A8A]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/25 to-transparent" />
        <div className="absolute bottom-8 left-8 right-8 sm:bottom-12 sm:left-12 sm:right-12 max-w-xl text-white">
          <p className="text-xs font-mono text-white/75 tracking-wide mb-2">
            End-to-end screening workflow
          </p>
          <p className="font-display text-xl sm:text-2xl font-medium leading-snug text-white">
            Every score connects directly back to documented resume evidence, custom rubric
            weights, and recruiter review notes.
          </p>
        </div>
      </div>
    </div>
  );
}
