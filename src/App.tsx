import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { Menu, Plus, Upload } from 'lucide-react';
import { auth } from './lib/firebase';
import {
  createCandidate,
  createJob,
  deleteCandidate,
  deleteJob,
  deleteScreening,
  ensureUserProfile,
  fetchAllWorkspaceData,
  saveEvaluationRun,
  saveScreening,
  seedSampleDataset,
  updateJob,
  updateScreeningDecision,
} from './lib/db';
import type {
  AppSection,
  AuditLog,
  Candidate,
  EvaluationRun,
  Job,
  ReviewStatus,
  Screening,
} from './lib/types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SignInScreen } from './components/SignInScreen';
import { Sidebar } from './components/Sidebar';
import { OverviewView } from './components/OverviewView';
import { JobsView } from './components/JobsView';
import { CandidatesView } from './components/CandidatesView';
import { ScreeningLabView } from './components/ScreeningLabView';
import { CompareView } from './components/CompareView';
import { ArchitectureEvalView } from './components/ArchitectureEvalView';
import { ResumeUploadModal } from './components/ResumeUploadModal';
import { JobModal } from './components/JobModal';

const SECTION_TITLE: Record<AppSection, { title: string; subtitle: string }> = {
  overview: {
    title: 'Overview',
    subtitle: 'Screening pipeline activity, ranked candidates, and human review decisions',
  },
  jobs: {
    title: 'Job Roles',
    subtitle: 'Manage job descriptions, extracted skill requirements, and rubric weights',
  },
  candidates: {
    title: 'Candidates',
    subtitle: 'Structured applicant profiles parsed from PDF, DOCX, and text resumes',
  },
  screening: {
    title: 'Screening Lab',
    subtitle: 'Execute 4-stage AI evaluation workflows and record audited decisions',
  },
  compare: {
    title: 'Compare Applicants',
    subtitle: 'Side-by-side rubric scores, skill overlap, and blind-review comparison',
  },
  architecture: {
    title: 'Evaluation & Architecture',
    subtitle: 'System blueprint, fairness safeguards, and automated live pipeline checks',
  },
};

function HireWiseWorkspace() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [evaluations, setEvaluations] = useState<EvaluationRun[]>([]);

  const [activeSection, setActiveSection] = useState<AppSection>('overview');
  const [blindMode, setBlindMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);

  const [preselectedJobId, setPreselectedJobId] = useState<string | undefined>(undefined);
  const [preselectedCandidateId, setPreselectedCandidateId] = useState<string | undefined>(undefined);
  const [selectedScreeningId, setSelectedScreeningId] = useState<string | undefined>(undefined);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setLoadingData(true);
        setDataError('');
        try {
          await ensureUserProfile(nextUser);
          const payload = await fetchAllWorkspaceData(nextUser.uid);
          setJobs(payload.jobs);
          setCandidates(payload.candidates);
          setScreenings(payload.screenings);
          setAuditLogs(payload.auditLogs);
          setEvaluations(payload.evaluations);
        } catch (err) {
          setDataError(
            err instanceof Error ? err.message : 'Unable to load workspace data from Firestore.'
          );
        } finally {
          setLoadingData(false);
        }
      } else {
        setJobs([]);
        setCandidates([]);
        setScreenings([]);
        setAuditLogs([]);
        setEvaluations([]);
      }
    });
    return unsub;
  }, []);

  const refreshWorkspace = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const payload = await fetchAllWorkspaceData(user.uid);
      setJobs(payload.jobs);
      setCandidates(payload.candidates);
      setScreenings(payload.screenings);
      setAuditLogs(payload.auditLogs);
      setEvaluations(payload.evaluations);
    } finally {
      setLoadingData(false);
    }
  }, [user]);

  const handleSaveJob = async (raw: Partial<Job>, existingId?: string) => {
    if (!user) return;
    if (existingId) {
      const updated = await updateJob(user.uid, existingId, raw);
      setJobs((prev) => prev.map((j) => (j.id === existingId ? updated : j)));
    } else {
      const created = await createJob(user.uid, raw);
      setJobs((prev) => [created, ...prev]);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    await deleteJob(jobId);
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
  };

  const handleSaveCandidate = async (parsed: Partial<Candidate>) => {
    if (!user) return;
    const created = await createCandidate(user.uid, parsed);
    setCandidates((prev) => [created, ...prev]);
  };

  const handleDeleteCandidate = async (candidateId: string) => {
    await deleteCandidate(candidateId);
    setCandidates((prev) => prev.filter((c) => c.id !== candidateId));
  };

  const handleRunScreeningSave = async (
    raw: Partial<Screening>,
    existingId?: string
  ): Promise<Screening> => {
    if (!user) throw new Error('Sign in required.');
    const saved = await saveScreening(user.uid, raw, existingId);
    setScreenings((prev) => {
      if (existingId) {
        return prev.map((s) => (s.id === existingId ? saved : s));
      }
      return [saved, ...prev];
    });
    return saved;
  };

  const handleUpdateDecision = async (
    screening: Screening,
    newStatus: ReviewStatus,
    notes: string
  ) => {
    if (!user) return;
    const result = await updateScreeningDecision({
      uid: user.uid,
      reviewerEmail: user.email || 'recruiter',
      screening,
      newStatus,
      reviewerNotes: notes,
    });
    setScreenings((prev) =>
      prev.map((s) => (s.id === screening.id ? result.screening : s))
    );
    setAuditLogs((prev) => [result.log, ...prev]);
  };

  const handleDeleteScreening = async (id: string) => {
    await deleteScreening(id);
    setScreenings((prev) => prev.filter((s) => s.id !== id));
    if (selectedScreeningId === id) setSelectedScreeningId(undefined);
  };

  const handleSaveEvaluation = async (raw: Partial<EvaluationRun>): Promise<EvaluationRun> => {
    if (!user) throw new Error('Sign in required.');
    const saved = await saveEvaluationRun(user.uid, raw);
    setEvaluations((prev) => [saved, ...prev]);
    return saved;
  };

  const handleLoadSample = async () => {
    if (!user) return;
    await seedSampleDataset(user.uid);
    await refreshWorkspace();
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA]">
        <p className="text-sm text-[#64748B]">Loading HireWise AI...</p>
      </div>
    );
  }

  if (!user) {
    return <SignInScreen />;
  }

  const meta = SECTION_TITLE[activeSection];

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A]">
      <Sidebar
        activeSection={activeSection}
        onSelect={setActiveSection}
        user={user}
        onSignOut={handleSignOut}
        blindMode={blindMode}
        onToggleBlindMode={() => setBlindMode((v) => !v)}
        counts={{
          jobs: jobs.length,
          candidates: candidates.length,
          screenings: screenings.length,
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-60 min-h-screen flex flex-col">
        <header className="h-16 bg-white border-b border-[#E4E7EC] px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-10">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 text-[#475569] hover:text-[#0F172A] rounded-md cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-semibold text-[#0F172A] truncate">
                {meta.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-[#0F172A] bg-white border border-[#E4E7EC] hover:bg-[#F7F8FA] rounded-md cursor-pointer whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Upload Resume</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingJob(null);
                setJobModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-md cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Job</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1320px] w-full mx-auto">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm text-[#64748B]">{meta.subtitle}</p>
            {blindMode && (
              <span className="text-xs font-medium text-[#0F172A]">
                Blind review active · Names and schools masked
              </span>
            )}
          </div>

          {dataError && (
            <div className="mb-6 p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-sm text-[#B91C1C]">
              {dataError}
            </div>
          )}

          {loadingData && jobs.length === 0 && candidates.length === 0 ? (
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-8 space-y-4 animate-pulse">
              <div className="h-5 w-48 bg-[#E4E7EC] rounded" />
              <div className="h-4 w-full bg-[#F1F5F9] rounded" />
              <div className="h-4 w-3/4 bg-[#F1F5F9] rounded" />
            </div>
          ) : (
            <>
              {activeSection === 'overview' && (
                <OverviewView
                  jobs={jobs}
                  candidates={candidates}
                  screenings={screenings}
                  auditLogs={auditLogs}
                  blindMode={blindMode}
                  onNavigate={setActiveSection}
                  onOpenNewJob={() => {
                    setEditingJob(null);
                    setJobModalOpen(true);
                  }}
                  onOpenUpload={() => setUploadOpen(true)}
                  onSelectScreening={(id) => {
                    setSelectedScreeningId(id);
                    setActiveSection('screening');
                  }}
                  onLoadSample={handleLoadSample}
                />
              )}

              {activeSection === 'jobs' && (
                <JobsView
                  jobs={jobs}
                  screenings={screenings}
                  onOpenNewJob={() => {
                    setEditingJob(null);
                    setJobModalOpen(true);
                  }}
                  onEditJob={(job) => {
                    setEditingJob(job);
                    setJobModalOpen(true);
                  }}
                  onDeleteJob={handleDeleteJob}
                  onScreenForJob={(jobId) => {
                    setPreselectedJobId(jobId);
                    setActiveSection('screening');
                  }}
                />
              )}

              {activeSection === 'candidates' && (
                <CandidatesView
                  candidates={candidates}
                  screenings={screenings}
                  blindMode={blindMode}
                  onOpenUpload={() => setUploadOpen(true)}
                  onDeleteCandidate={handleDeleteCandidate}
                  onScreenCandidate={(candId) => {
                    setPreselectedCandidateId(candId);
                    setActiveSection('screening');
                  }}
                />
              )}

              {activeSection === 'screening' && (
                <ScreeningLabView
                  jobs={jobs}
                  candidates={candidates}
                  screenings={screenings}
                  auditLogs={auditLogs}
                  blindMode={blindMode}
                  preselectedJobId={preselectedJobId}
                  preselectedCandidateId={preselectedCandidateId}
                  selectedScreeningId={selectedScreeningId}
                  onSelectScreening={setSelectedScreeningId}
                  onRunScreeningSave={handleRunScreeningSave}
                  onUpdateDecision={handleUpdateDecision}
                  onDeleteScreening={handleDeleteScreening}
                />
              )}

              {activeSection === 'compare' && (
                <CompareView
                  jobs={jobs}
                  candidates={candidates}
                  screenings={screenings}
                  blindMode={blindMode}
                  onSelectScreening={(id) => {
                    setSelectedScreeningId(id);
                    setActiveSection('screening');
                  }}
                />
              )}

              {activeSection === 'architecture' && (
                <ArchitectureEvalView
                  evaluations={evaluations}
                  onSaveEvaluation={handleSaveEvaluation}
                />
              )}
            </>
          )}
        </main>
      </div>

      <ResumeUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSaveCandidate={handleSaveCandidate}
      />

      <JobModal
        open={jobModalOpen}
        editingJob={editingJob}
        onClose={() => {
          setJobModalOpen(false);
          setEditingJob(null);
        }}
        onSave={handleSaveJob}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HireWiseWorkspace />
    </ErrorBoundary>
  );
}
