import React, { useState } from 'react';
import { ArrowUpRight, Database, Loader2, Plus, Upload } from 'lucide-react';
import type { AppSection, AuditLog, Candidate, Job, Screening } from '../lib/types';
import { formatFirestoreDate, maskCandidateName } from '../lib/validation';

interface OverviewViewProps {
  jobs: Job[];
  candidates: Candidate[];
  screenings: Screening[];
  auditLogs: AuditLog[];
  blindMode: boolean;
  onNavigate: (section: AppSection) => void;
  onOpenNewJob: () => void;
  onOpenUpload: () => void;
  onSelectScreening: (screeningId: string) => void;
  onLoadSample: () => Promise<void>;
}

const BAND_TEXT_COLOR: Record<string, string> = {
  'Strong Match': 'text-[#15803D]',
  'Good Fit': 'text-[#1E40AF]',
  Consider: 'text-[#B45309]',
  'Low Fit': 'text-[#B91C1C]',
};

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending review',
  shortlisted: 'Shortlisted',
  advance: 'Advanced',
  hold: 'On hold',
  rejected: 'Not selected',
};

export function OverviewView({
  jobs,
  candidates,
  screenings,
  auditLogs,
  blindMode,
  onNavigate,
  onOpenNewJob,
  onOpenUpload,
  onSelectScreening,
  onLoadSample,
}: OverviewViewProps) {
  const [seeding, setSeeding] = useState(false);

  const openJobsCount = jobs.filter((j) => j.status === 'open').length;
  const shortlistedCount = screenings.filter(
    (s) => s.reviewStatus === 'shortlisted' || s.reviewStatus === 'advance'
  ).length;
  const avgScore = screenings.length
    ? Math.round(screenings.reduce((acc, s) => acc + s.overallScore, 0) / screenings.length)
    : 0;

  const topScreenings = [...screenings]
    .sort((a, b) => b.overallScore - a.overallScore)
    .slice(0, 6);

  const isEmpty = jobs.length === 0 && candidates.length === 0 && screenings.length === 0;

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await onLoadSample();
    } finally {
      setSeeding(false);
    }
  };

  if (isEmpty) {
    return (
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-8 sm:p-12">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#1E40AF] mb-2">Getting started</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F172A] mb-3">
            Set up your first screening pipeline.
          </h2>
          <p className="text-[15px] text-[#475569] leading-relaxed mb-8">
            Create a job description with custom rubric weights, upload candidate resumes in PDF or
            DOCX format, or load a compact sample dataset (2 job roles, 4 candidates, 3 screening
            reports) to explore the full evaluation and comparison workflow right away.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              {seeding ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Database className="w-4 h-4" />
              )}
              <span>{seeding ? 'Loading Sample Data...' : 'Load Sample Dataset'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenNewJob}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0F172A] bg-white border border-[#E4E7EC] hover:bg-[#F7F8FA] rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Create Job Role</span>
            </button>
            <button
              type="button"
              onClick={onOpenUpload}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0F172A] bg-white border border-[#E4E7EC] hover:bg-[#F7F8FA] rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Resume</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#E4E7EC] bg-white rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-[#E4E7EC]">
        <div className="p-5 sm:p-6">
          <p className="text-xs text-[#64748B] mb-2">Open Roles</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#0F172A] tabular-nums">
            {openJobsCount}
          </p>
          <p className="text-xs text-[#64748B] mt-1 tabular-nums">{jobs.length} total roles</p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-[#64748B] mb-2">Parsed Candidates</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#0F172A] tabular-nums">
            {candidates.length}
          </p>
          <p className="text-xs text-[#64748B] mt-1">Structured profiles</p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-[#64748B] mb-2">Shortlisted / Advanced</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#0F172A] tabular-nums">
            {shortlistedCount}
          </p>
          <p className="text-xs text-[#64748B] mt-1 tabular-nums">
            {screenings.length} screened
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-[#64748B] mb-2">Mean Rubric Score</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#0F172A] tabular-nums">
            {screenings.length ? `${avgScore}` : '—'}
            {screenings.length > 0 && (
              <span className="text-sm font-normal text-[#64748B]">/100</span>
            )}
          </p>
          <p className="text-xs text-[#64748B] mt-1">Weighted across rubrics</p>
        </div>
      </div>

      <section className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              Top Screened Candidates
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              AI-assisted recommendations pending or confirmed by human recruiter review
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('screening')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer whitespace-nowrap"
          >
            <span>Open Screening Lab</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {topScreenings.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-[#475569] mb-4">
              No screening reports generated yet. Run your first candidate through the Screening Lab.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('screening')}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-md cursor-pointer whitespace-nowrap"
            >
              Run First Screening
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E4E7EC] text-left text-xs text-[#64748B]">
                  <th className="py-3 px-6 font-medium">Candidate</th>
                  <th className="py-3 px-4 font-medium">Role</th>
                  <th className="py-3 px-4 font-medium text-right">Rubric Score</th>
                  <th className="py-3 px-4 font-medium">Assessment</th>
                  <th className="py-3 px-6 font-medium text-right">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                {topScreenings.map((scr) => (
                  <tr
                    key={scr.id}
                    onClick={() => onSelectScreening(scr.id)}
                    className="hover:bg-[#F7F8FA] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-6">
                      <p className="font-medium text-[#0F172A]">
                        {maskCandidateName(scr.candidateId, scr.candidateName, blindMode)}
                      </p>
                      <p className="text-xs text-[#64748B] truncate max-w-[260px]">
                        {scr.candidateHeadline || 'Structured profile'}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-[#475569] whitespace-nowrap">{scr.jobTitle}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-medium text-[#0F172A] tabular-nums whitespace-nowrap">
                      {scr.overallScore}/100
                    </td>
                    <td
                      className={`py-3.5 px-4 font-medium whitespace-nowrap ${
                        BAND_TEXT_COLOR[scr.recommendationBand] || 'text-[#475569]'
                      }`}
                    >
                      {scr.recommendationBand}
                    </td>
                    <td className="py-3.5 px-6 text-right text-xs text-[#475569] whitespace-nowrap">
                      {STATUS_LABEL[scr.reviewStatus] || scr.reviewStatus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">Active Job Roles</h2>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer whitespace-nowrap"
            >
              Manage all
            </button>
          </div>
          <div className="divide-y divide-[#E4E7EC]">
            {jobs.slice(0, 4).map((job) => {
              const count = screenings.filter((s) => s.jobId === job.id).length;
              return (
                <div key={job.id} className="px-6 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0F172A] truncate">{job.title}</p>
                    <p className="text-xs text-[#64748B] mt-0.5 truncate">
                      {job.department} · {job.location} · {job.employmentType}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono tabular-nums text-[#0F172A]">
                      {count} screened
                    </p>
                    <p className="text-xs text-[#64748B] tabular-nums">
                      {job.mustHaveSkills.length} required skills
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              Recent Review Activity
            </h2>
            <span className="text-xs text-[#64748B]">Audit trail</span>
          </div>
          {auditLogs.length === 0 ? (
            <div className="p-6 text-sm text-[#64748B]">
              No recruiter decision changes logged yet. Update a candidate decision inside the
              Screening Lab to record an immutable audit entry.
            </div>
          ) : (
            <div className="divide-y divide-[#E4E7EC]">
              {auditLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="px-6 py-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-medium text-[#0F172A] truncate">
                      {maskCandidateName(log.candidateId, log.candidateName, blindMode)}
                    </p>
                    <span className="text-xs text-[#64748B] whitespace-nowrap">
                      {formatFirestoreDate(log.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] mt-0.5">
                    {STATUS_LABEL[log.previousStatus]} to {STATUS_LABEL[log.newStatus]}
                    {log.note ? ` · ${log.note}` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
