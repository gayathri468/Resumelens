import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, ArrowRight } from 'lucide-react';
import type { Job, Screening } from '../lib/types';

interface JobsViewProps {
  jobs: Job[];
  screenings: Screening[];
  onOpenNewJob: () => void;
  onEditJob: (job: Job) => void;
  onDeleteJob: (jobId: string) => Promise<void>;
  onScreenForJob: (jobId: string) => void;
}

export function JobsView({
  jobs,
  screenings,
  onOpenNewJob,
  onEditJob,
  onDeleteJob,
  onScreenForJob,
}: JobsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'paused' | 'closed'>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((job) => {
      if (statusFilter !== 'all' && job.status !== statusFilter) return false;
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        job.department.toLowerCase().includes(q) ||
        job.mustHaveSkills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [jobs, search, statusFilter]);

  const handleDelete = async (job: Job) => {
    setDeletingId(job.id);
    try {
      await onDeleteJob(job.id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roles or skills..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md focus:border-[#1E40AF] focus:outline-none"
            />
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-[#E4E7EC]/60 rounded-md">
            {(['all', 'open', 'paused', 'closed'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 text-xs font-medium rounded capitalize transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-white text-[#0F172A]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenNewJob}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-md cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Job Role</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-12 text-center">
          <p className="text-sm font-medium text-[#0F172A] mb-1">No matching job roles</p>
          <p className="text-xs text-[#64748B] mb-5">
            Create a job description with custom rubric weights to begin screening applicants.
          </p>
          <button
            type="button"
            onClick={onOpenNewJob}
            className="px-4 py-2 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-md cursor-pointer whitespace-nowrap"
          >
            Create Job Role
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((job) => {
            const jobScreenings = screenings.filter((s) => s.jobId === job.id);
            const shortlisted = jobScreenings.filter(
              (s) => s.reviewStatus === 'shortlisted' || s.reviewStatus === 'advance'
            ).length;
            return (
              <article
                key={job.id}
                className="bg-white border border-[#E4E7EC] rounded-lg p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-[#E4E7EC]">
                  <div className="min-w-0 max-w-3xl">
                    <div className="flex items-center gap-2 text-xs text-[#64748B] mb-1">
                      <span className="capitalize font-medium text-[#0F172A]">{job.status}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.department}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.employmentType}</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                      {job.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed mt-2 line-clamp-2">
                      {job.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onScreenForJob(job.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-md cursor-pointer whitespace-nowrap"
                    >
                      <span>Screen</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditJob(job)}
                      aria-label={`Edit ${job.title}`}
                      className="p-2 text-[#475569] hover:text-[#0F172A] border border-[#E4E7EC] rounded-md hover:bg-[#F7F8FA] cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(job)}
                      disabled={deletingId === job.id}
                      aria-label={`Delete ${job.title}`}
                      className="p-2 text-[#475569] hover:text-[#B91C1C] border border-[#E4E7EC] rounded-md hover:bg-[#FEF2F2] disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
                  <div>
                    <p className="text-[#64748B] mb-1">Required skills</p>
                    <p className="text-[#0F172A] leading-relaxed">
                      {job.mustHaveSkills.length ? job.mustHaveSkills.join(' · ') : 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#64748B] mb-1">Rubric weights (Skills / Exp / Edu / Fit)</p>
                    <p className="font-mono tabular-nums text-[#0F172A]">
                      {job.rubricSkillsWeight}% / {job.rubricExperienceWeight}% /{' '}
                      {job.rubricEducationWeight}% / {job.rubricAlignmentWeight}%
                    </p>
                    <p className="text-[#64748B] mt-1 tabular-nums">
                      Min {job.minYearsExperience} yrs · {job.educationRequirement}
                    </p>
                  </div>
                  <div className="md:text-right">
                    <p className="text-[#64748B] mb-1">Pipeline progress</p>
                    <p className="font-mono tabular-nums text-[#0F172A]">
                      {jobScreenings.length} screened · {shortlisted} shortlisted
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
