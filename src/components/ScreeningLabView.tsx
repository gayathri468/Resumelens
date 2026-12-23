import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Loader2,
  Play,
  Trash2,
} from 'lucide-react';
import type { AuditLog, Candidate, Job, ReviewStatus, Screening } from '../lib/types';
import { formatFirestoreDate, maskCandidateName } from '../lib/validation';

interface ScreeningLabViewProps {
  jobs: Job[];
  candidates: Candidate[];
  screenings: Screening[];
  auditLogs: AuditLog[];
  blindMode: boolean;
  preselectedJobId?: string;
  preselectedCandidateId?: string;
  selectedScreeningId?: string;
  onSelectScreening: (id: string) => void;
  onRunScreeningSave: (screening: Partial<Screening>, existingId?: string) => Promise<Screening>;
  onUpdateDecision: (
    screening: Screening,
    newStatus: ReviewStatus,
    notes: string
  ) => Promise<void>;
  onDeleteScreening: (id: string) => Promise<void>;
}

const BAND_STYLES: Record<string, string> = {
  'Strong Match': 'text-[#15803D]',
  'Good Fit': 'text-[#1E40AF]',
  Consider: 'text-[#B45309]',
  'Low Fit': 'text-[#B91C1C]',
};

const DECISION_OPTIONS: Array<{ value: ReviewStatus; label: string }> = [
  { value: 'pending', label: 'Pending' },
  { value: 'shortlisted', label: 'Shortlist' },
  { value: 'advance', label: 'Advance' },
  { value: 'hold', label: 'Hold' },
  { value: 'rejected', label: 'Not selected' },
];

const AGENT_STAGES = [
  'Requirement Decomposition',
  'Evidence & Skills Matcher',
  'Rubric Scoring & Fairness Audit',
  'Explainable Synthesis',
];

export function ScreeningLabView({
  jobs,
  candidates,
  screenings,
  auditLogs,
  blindMode,
  preselectedJobId,
  preselectedCandidateId,
  selectedScreeningId,
  onSelectScreening,
  onRunScreeningSave,
  onUpdateDecision,
  onDeleteScreening,
}: ScreeningLabViewProps) {
  const [jobId, setJobId] = useState(preselectedJobId || jobs[0]?.id || '');
  const [candidateId, setCandidateId] = useState(preselectedCandidateId || candidates[0]?.id || '');
  const [running, setRunning] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  const [error, setError] = useState('');
  const [showTrace, setShowTrace] = useState(false);
  const [decisionStatus, setDecisionStatus] = useState<ReviewStatus>('pending');
  const [decisionNotes, setDecisionNotes] = useState('');
  const [savingDecision, setSavingDecision] = useState(false);
  const [decisionSavedMsg, setDecisionSavedMsg] = useState('');

  useEffect(() => {
    if (preselectedJobId) setJobId(preselectedJobId);
    else if (!jobId && jobs[0]) setJobId(jobs[0].id);
  }, [preselectedJobId, jobs, jobId]);

  useEffect(() => {
    if (preselectedCandidateId) setCandidateId(preselectedCandidateId);
    else if (!candidateId && candidates[0]) setCandidateId(candidates[0].id);
  }, [preselectedCandidateId, candidates, candidateId]);

  const activeScreening = useMemo(() => {
    if (selectedScreeningId) {
      const found = screenings.find((s) => s.id === selectedScreeningId);
      if (found) return found;
    }
    return screenings[0] || null;
  }, [screenings, selectedScreeningId]);

  useEffect(() => {
    if (activeScreening) {
      setDecisionStatus(activeScreening.reviewStatus);
      setDecisionNotes(activeScreening.reviewerNotes || '');
      setDecisionSavedMsg('');
    }
  }, [activeScreening]);

  const screeningLogs = useMemo(() => {
    if (!activeScreening) return [];
    return auditLogs.filter((l) => l.screeningId === activeScreening.id);
  }, [auditLogs, activeScreening]);

  const handleRunAgent = async () => {
    const job = jobs.find((j) => j.id === jobId);
    const candidate = candidates.find((c) => c.id === candidateId);
    if (!job || !candidate) {
      setError('Select both a job role and a candidate profile before running screening.');
      return;
    }
    setError('');
    setRunning(true);
    setStageIdx(0);

    const ticker = window.setInterval(() => {
      setStageIdx((prev) => (prev < 3 ? prev + 1 : prev));
    }, 1800);

    try {
      const res = await fetch('/api/screenings/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job, candidate, blindMode }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Screening workflow failed.');
      }

      const existing = screenings.find(
        (s) => s.jobId === job.id && s.candidateId === candidate.id
      );
      const saved = await onRunScreeningSave(data.screening, existing?.id);
      onSelectScreening(saved.id);
      setShowTrace(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete AI screening.');
    } finally {
      window.clearInterval(ticker);
      setRunning(false);
    }
  };

  const handleSaveDecision = async () => {
    if (!activeScreening) return;
    setSavingDecision(true);
    setDecisionSavedMsg('');
    setError('');
    try {
      await onUpdateDecision(activeScreening, decisionStatus, decisionNotes);
      setDecisionSavedMsg('Decision saved to audit trail.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update decision.');
    } finally {
      setSavingDecision(false);
    }
  };

  const activeJob = activeScreening ? jobs.find((j) => j.id === activeScreening.jobId) : null;

  return (
    <div className="space-y-6">
      {/* Execution Control Bar */}
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-end gap-4">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="screen-job" className="block text-xs font-medium text-[#475569] mb-1.5">
              Target job role
            </label>
            <select
              id="screen-job"
              value={jobId}
              onChange={(e) => setJobId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md focus:border-[#1E40AF] focus:outline-none"
            >
              {jobs.length === 0 && <option value="">No job roles available</option>}
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} ({j.department})
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label
              htmlFor="screen-candidate"
              className="block text-xs font-medium text-[#475569] mb-1.5"
            >
              Candidate profile
            </label>
            <select
              id="screen-candidate"
              value={candidateId}
              onChange={(e) => setCandidateId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md focus:border-[#1E40AF] focus:outline-none"
            >
              {candidates.length === 0 && <option value="">No candidates available</option>}
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {maskCandidateName(c.id, c.fullName, blindMode)} ({c.yearsExperience} yrs)
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleRunAgent}
            disabled={running || !jobs.length || !candidates.length}
            className="inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] disabled:opacity-50 rounded-md cursor-pointer whitespace-nowrap shrink-0 h-[38px]"
          >
            {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'Running Screening...' : 'Run Screening Agent'}</span>
          </button>
        </div>

        {running && (
          <div className="mt-5 pt-4 border-t border-[#E4E7EC] grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {AGENT_STAGES.map((label, idx) => (
              <div
                key={label}
                className={
                  idx < stageIdx
                    ? 'text-[#15803D] font-medium'
                    : idx === stageIdx
                    ? 'text-[#1E40AF] font-medium'
                    : 'text-[#64748B]'
                }
              >
                <span className="font-mono mr-1.5">0{idx + 1}.</span>
                {label}
              </div>
            ))}
          </div>
        )}

        {error && (
          <p className="mt-4 text-sm text-[#B91C1C]" role="alert">
            {error}
          </p>
        )}
      </section>

      {screenings.length === 0 ? (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-12 text-center">
          <p className="text-sm font-medium text-[#0F172A] mb-1">No screening reports yet</p>
          <p className="text-xs text-[#64748B]">
            Choose a job role and candidate above to run the 4-stage AI evaluation pipeline.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Screening History Queue */}
          <div className="xl:col-span-4 bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E4E7EC] flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[#0F172A]">
                Screening Reports ({screenings.length})
              </h2>
              <span className="text-xs text-[#64748B]">Score</span>
            </div>
            <div className="divide-y divide-[#E4E7EC] max-h-[680px] overflow-y-auto">
              {screenings.map((scr) => {
                const isSelected = activeScreening?.id === scr.id;
                return (
                  <button
                    key={scr.id}
                    type="button"
                    onClick={() => onSelectScreening(scr.id)}
                    className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F7F8FA]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#0F172A] truncate">
                          {maskCandidateName(scr.candidateId, scr.candidateName, blindMode)}
                        </p>
                        <p className="text-xs text-[#64748B] truncate mt-0.5">{scr.jobTitle}</p>
                        <p
                          className={`text-xs font-medium mt-1.5 ${
                            BAND_STYLES[scr.recommendationBand] || 'text-[#475569]'
                          }`}
                        >
                          {scr.recommendationBand}
                          <span className="text-[#64748B] font-normal">
                            {' '}
                            · {scr.reviewStatus}
                          </span>
                        </p>
                      </div>
                      <span className="font-mono text-base font-semibold text-[#0F172A] tabular-nums shrink-0">
                        {scr.overallScore}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detailed Screening Report */}
          {activeScreening && (
            <article className="xl:col-span-8 bg-white border border-[#E4E7EC] rounded-lg divide-y divide-[#E4E7EC]">
              <div className="p-6 flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 max-w-xl">
                  <p className="text-xs text-[#64748B] mb-1">
                    {activeScreening.jobTitle} · AI-assisted brief requiring human review
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-[#0F172A]">
                    {maskCandidateName(
                      activeScreening.candidateId,
                      activeScreening.candidateName,
                      blindMode
                    )}
                  </h2>
                  <p className="text-sm text-[#475569] mt-0.5">
                    {activeScreening.candidateHeadline}
                  </p>
                </div>
                <div className="flex items-start gap-5 shrink-0">
                  <div className="text-right">
                    <p className="font-mono text-4xl font-semibold text-[#0F172A] tabular-nums leading-none">
                      {activeScreening.overallScore}
                      <span className="text-sm font-normal text-[#64748B]">/100</span>
                    </p>
                    <p
                      className={`text-xs font-medium mt-1.5 ${
                        BAND_STYLES[activeScreening.recommendationBand] || 'text-[#475569]'
                      }`}
                    >
                      {activeScreening.recommendationBand}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteScreening(activeScreening.id)}
                    aria-label="Delete screening report"
                    className="p-2 text-[#64748B] hover:text-[#B91C1C] border border-[#E4E7EC] rounded-md hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Executive Brief & Weighted Rubric Breakdown */}
              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-xs font-medium text-[#64748B] mb-2">Executive summary</h3>
                  <p className="text-sm text-[#0F172A] leading-relaxed">
                    {activeScreening.executiveSummary}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-medium text-[#64748B] mb-3">
                    Weighted rubric breakdown
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                    {[
                      {
                        label: 'Skills Match',
                        score: activeScreening.skillsScore,
                        weight: activeJob?.rubricSkillsWeight ?? 45,
                      },
                      {
                        label: 'Experience Fit',
                        score: activeScreening.experienceScore,
                        weight: activeJob?.rubricExperienceWeight ?? 25,
                      },
                      {
                        label: 'Education Alignment',
                        score: activeScreening.educationScore,
                        weight: activeJob?.rubricEducationWeight ?? 15,
                      },
                      {
                        label: 'Role Relevance',
                        score: activeScreening.alignmentScore,
                        weight: activeJob?.rubricAlignmentWeight ?? 15,
                      },
                    ].map((dim) => (
                      <div key={dim.label}>
                        <div className="flex items-baseline justify-between text-xs mb-1.5">
                          <span className="text-[#0F172A] font-medium">
                            {dim.label}{' '}
                            <span className="text-[#64748B] font-normal font-mono">
                              ({dim.weight}%)
                            </span>
                          </span>
                          <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                            {dim.score}/100
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-[#E4E7EC] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#1E40AF] rounded-full"
                            style={{ width: `${Math.min(100, Math.max(0, dim.score))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Skill Coverage */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                <div>
                  <h3 className="text-xs font-medium text-[#15803D] mb-2">
                    Matched ({activeScreening.matchedSkills.length})
                  </h3>
                  <p className="text-xs text-[#0F172A] leading-relaxed">
                    {activeScreening.matchedSkills.join(' · ') || 'None identified'}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-[#B45309] mb-2">
                    Partial / transferable ({activeScreening.partialSkills.length})
                  </h3>
                  <p className="text-xs text-[#0F172A] leading-relaxed">
                    {activeScreening.partialSkills.join(' · ') || 'None flagged'}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-[#B91C1C] mb-2">
                    Missing ({activeScreening.missingSkills.length})
                  </h3>
                  <p className="text-xs text-[#0F172A] leading-relaxed">
                    {activeScreening.missingSkills.join(' · ') || 'No critical gaps'}
                  </p>
                </div>
              </div>

              {/* Strengths, Gaps, Evidence */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <h3 className="text-xs font-medium text-[#64748B] mb-2">Key strengths</h3>
                  <ul className="space-y-2 text-xs text-[#0F172A] leading-relaxed list-disc pl-4">
                    {activeScreening.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-[#64748B] mb-2">Gaps to verify</h3>
                  <ul className="space-y-2 text-xs text-[#0F172A] leading-relaxed list-disc pl-4">
                    {activeScreening.gaps.map((g, i) => (
                      <li key={i}>{g}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {activeScreening.evidenceQuotes.length > 0 && (
                <div className="p-6">
                  <h3 className="text-xs font-medium text-[#64748B] mb-3">
                    Documented resume evidence
                  </h3>
                  <div className="divide-y divide-[#E4E7EC]">
                    {activeScreening.evidenceQuotes.map((ev, i) => (
                      <div key={i} className="py-3 first:pt-0 last:pb-0">
                        <div className="flex items-center justify-between gap-3 mb-1">
                          <span className="text-xs font-medium text-[#0F172A]">
                            {ev.requirement}
                          </span>
                          <span
                            className={`text-xs font-medium capitalize ${
                              ev.strength === 'strong'
                                ? 'text-[#15803D]'
                                : ev.strength === 'partial'
                                ? 'text-[#B45309]'
                                : 'text-[#B91C1C]'
                            }`}
                          >
                            {ev.strength} evidence
                          </span>
                        </div>
                        <p className="text-xs text-[#475569] italic leading-relaxed">
                          &ldquo;{ev.quote}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tailored Interview Questions */}
              {activeScreening.interviewQuestions.length > 0 && (
                <div className="p-6">
                  <h3 className="text-xs font-medium text-[#64748B] mb-3">
                    Suggested interview questions
                  </h3>
                  <div className="space-y-4">
                    {activeScreening.interviewQuestions.map((iq, i) => (
                      <div key={i} className="text-xs">
                        <p className="font-medium text-[#1E40AF] mb-0.5">{iq.focus}</p>
                        <p className="text-sm text-[#0F172A] mb-0.5">{iq.question}</p>
                        <p className="text-[#64748B]">{iq.rationale}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bias & Governance Audit */}
              {activeScreening.biasAuditFlags.length > 0 && (
                <div className="p-6 space-y-2.5">
                  <h3 className="text-xs font-medium text-[#64748B]">
                    Fairness &amp; bias audit notes
                  </h3>
                  {activeScreening.biasAuditFlags.map((flag, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs">
                      {flag.severity === 'caution' ? (
                        <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                      ) : (
                        <Info className="w-4 h-4 text-[#1E40AF] shrink-0 mt-0.5" />
                      )}
                      <p className="text-[#334155] leading-relaxed">
                        <span className="font-medium text-[#0F172A]">{flag.category}:</span>{' '}
                        {flag.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Expandable Agent Execution Trace */}
              <div className="p-6">
                <button
                  type="button"
                  onClick={() => setShowTrace((v) => !v)}
                  className="w-full flex items-center justify-between text-xs font-medium text-[#0F172A] cursor-pointer"
                >
                  <span>Agent execution trace ({activeScreening.agentTrace.length} nodes)</span>
                  {showTrace ? (
                    <ChevronUp className="w-4 h-4 text-[#64748B]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#64748B]" />
                  )}
                </button>
                {showTrace && (
                  <div className="mt-4 divide-y divide-[#E4E7EC] border-t border-[#E4E7EC]">
                    {activeScreening.agentTrace.map((t) => (
                      <div key={t.step} className="py-3 flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-medium text-[#0F172A]">
                            0{t.step}. {t.nodeName}
                          </p>
                          <p className="text-xs text-[#64748B] mt-0.5">{t.outputSummary}</p>
                        </div>
                        <span className="font-mono text-xs tabular-nums text-[#64748B] whitespace-nowrap">
                          {t.durationMs} ms
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Human Review Decision Panel */}
              <div className="p-6 bg-[#F7F8FA] space-y-4 rounded-b-lg">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-[#0F172A]">
                    Human Recruiter Decision
                  </h3>
                  {decisionSavedMsg && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {decisionSavedMsg}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {DECISION_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDecisionStatus(opt.value)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                        decisionStatus === opt.value
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-white text-[#475569] border-[#E4E7EC] hover:text-[#0F172A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={2}
                  value={decisionNotes}
                  onChange={(e) => setDecisionNotes(e.target.value)}
                  placeholder="Record recruiter rationale, portfolio observations, or interview next steps..."
                  className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md focus:border-[#1E40AF] focus:outline-none resize-y"
                />

                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs text-[#64748B]">
                    All changes append to your immutable review audit log.
                  </p>
                  <button
                    type="button"
                    onClick={handleSaveDecision}
                    disabled={savingDecision}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-md cursor-pointer whitespace-nowrap"
                  >
                    {savingDecision && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Save Decision</span>
                  </button>
                </div>

                {screeningLogs.length > 0 && (
                  <div className="pt-3 border-t border-[#E4E7EC] space-y-2">
                    <p className="text-xs font-medium text-[#64748B]">Decision history</p>
                    {screeningLogs.slice(0, 4).map((log) => (
                      <div key={log.id} className="text-xs text-[#475569] flex justify-between gap-3">
                        <span>
                          {log.previousStatus} to <strong className="text-[#0F172A]">{log.newStatus}</strong>
                          {log.note ? ` — ${log.note}` : ''}
                        </span>
                        <span className="text-[#64748B] whitespace-nowrap">
                          {formatFirestoreDate(log.createdAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
