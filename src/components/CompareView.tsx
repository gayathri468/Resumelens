import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Candidate, Job, Screening } from '../lib/types';
import { maskCandidateName } from '../lib/validation';

interface CompareViewProps {
  jobs: Job[];
  candidates: Candidate[];
  screenings: Screening[];
  blindMode: boolean;
  onSelectScreening: (screeningId: string) => void;
}

const CHART_COLORS = ['#1E40AF', '#0F172A', '#64748B', '#059669'];

export function CompareView({
  jobs,
  candidates,
  screenings,
  blindMode,
  onSelectScreening,
}: CompareViewProps) {
  const [selectedJobId, setSelectedJobId] = useState(jobs[0]?.id || '');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const jobScreenings = useMemo(() => {
    const effectiveJob = selectedJobId || jobs[0]?.id || '';
    return screenings
      .filter((s) => s.jobId === effectiveJob)
      .sort((a, b) => b.overallScore - a.overallScore);
  }, [screenings, selectedJobId, jobs]);

  const activeCompared = useMemo(() => {
    const valid = jobScreenings.filter((s) => selectedIds.includes(s.id));
    if (valid.length > 0) return valid.slice(0, 4);
    return jobScreenings.slice(0, 3);
  }, [jobScreenings, selectedIds]);

  const toggleCandidate = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const chartData = useMemo(() => {
    const dimensions = [
      { key: 'skillsScore', label: 'Skills' },
      { key: 'experienceScore', label: 'Experience' },
      { key: 'educationScore', label: 'Education' },
      { key: 'alignmentScore', label: 'Alignment' },
      { key: 'overallScore', label: 'Overall' },
    ] as const;

    return dimensions.map((dim) => {
      const row: Record<string, string | number> = { metric: dim.label };
      activeCompared.forEach((scr) => {
        const displayName = maskCandidateName(scr.candidateId, scr.candidateName, blindMode);
        row[displayName] = scr[dim.key];
      });
      return row;
    });
  }, [activeCompared, blindMode]);

  const activeJob = jobs.find((j) => j.id === (selectedJobId || jobs[0]?.id));

  if (jobs.length === 0 || screenings.length === 0) {
    return (
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-12 text-center">
        <p className="text-sm font-medium text-[#0F172A] mb-1">Not enough screenings to compare</p>
        <p className="text-xs text-[#64748B]">
          Screen at least two candidates against the same job role to unlock side-by-side rubric
          comparison.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-sm w-full">
            <label htmlFor="compare-job" className="block text-xs font-medium text-[#475569] mb-1.5">
              Compare candidates for role
            </label>
            <select
              id="compare-job"
              value={selectedJobId || jobs[0]?.id || ''}
              onChange={(e) => {
                setSelectedJobId(e.target.value);
                setSelectedIds([]);
              }}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md focus:border-[#1E40AF] focus:outline-none"
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title}
                </option>
              ))}
            </select>
          </div>
          {activeJob && (
            <p className="text-xs text-[#64748B] font-mono tabular-nums">
              Rubric: {activeJob.rubricSkillsWeight}% / {activeJob.rubricExperienceWeight}% /{' '}
              {activeJob.rubricEducationWeight}% / {activeJob.rubricAlignmentWeight}%
            </p>
          )}
        </div>

        {jobScreenings.length > 0 && (
          <div className="pt-3 border-t border-[#E4E7EC]">
            <p className="text-xs text-[#64748B] mb-2">
              Select up to 4 screened applicants ({activeCompared.length} shown)
            </p>
            <div className="flex flex-wrap gap-2">
              {jobScreenings.map((scr) => {
                const isActive = activeCompared.some((c) => c.id === scr.id);
                return (
                  <button
                    key={scr.id}
                    type="button"
                    onClick={() => toggleCandidate(scr.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                        : 'bg-white text-[#475569] border-[#E4E7EC] hover:text-[#0F172A]'
                    }`}
                  >
                    {maskCandidateName(scr.candidateId, scr.candidateName, blindMode)} ·{' '}
                    <span className="font-mono tabular-nums">{scr.overallScore}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {jobScreenings.length === 0 ? (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-10 text-center text-sm text-[#64748B]">
          No candidates have been screened for this role yet.
        </div>
      ) : (
        <>
          <section className="bg-white border border-[#E4E7EC] rounded-lg p-6">
            <h2 className="font-display text-base font-semibold text-[#0F172A] mb-1">
              Rubric Dimension Comparison
            </h2>
            <p className="text-xs text-[#64748B] mb-6">
              Side-by-side normalized scores across all four weighted screening dimensions
            </p>
            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
                  <XAxis
                    dataKey="metric"
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={{ stroke: '#E4E7EC' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E4E7EC',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  {activeCompared.map((scr, idx) => (
                    <Bar
                      key={scr.id}
                      dataKey={maskCandidateName(scr.candidateId, scr.candidateName, blindMode)}
                      fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      radius={[3, 3, 0, 0]}
                      maxBarSize={42}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E4E7EC] text-left text-xs text-[#64748B]">
                    <th className="py-3.5 px-6 font-medium min-w-[160px]">Criterion</th>
                    {activeCompared.map((scr) => (
                      <th key={scr.id} className="py-3.5 px-5 font-medium min-w-[210px]">
                        <button
                          type="button"
                          onClick={() => onSelectScreening(scr.id)}
                          className="text-left hover:text-[#1E40AF] cursor-pointer"
                        >
                          <p className="text-sm font-semibold text-[#0F172A]">
                            {maskCandidateName(scr.candidateId, scr.candidateName, blindMode)}
                          </p>
                          <p className="text-xs font-normal text-[#64748B] truncate max-w-[200px]">
                            {scr.candidateHeadline}
                          </p>
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC] text-xs">
                  <tr>
                    <td className="py-3.5 px-6 font-medium text-[#475569]">Overall Weighted Score</td>
                    {activeCompared.map((scr) => (
                      <td key={scr.id} className="py-3.5 px-5 font-mono text-lg font-semibold text-[#0F172A] tabular-nums">
                        {scr.overallScore}/100
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-6 font-medium text-[#475569]">Recommendation Band</td>
                    {activeCompared.map((scr) => (
                      <td key={scr.id} className="py-3.5 px-5 font-medium text-[#0F172A]">
                        {scr.recommendationBand}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-6 font-medium text-[#475569]">Years Experience</td>
                    {activeCompared.map((scr) => {
                      const cand = candidates.find((c) => c.id === scr.candidateId);
                      return (
                        <td key={scr.id} className="py-3.5 px-5 font-mono tabular-nums text-[#0F172A]">
                          {cand ? `${cand.yearsExperience} yrs` : '—'}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-6 font-medium text-[#475569]">Education</td>
                    {activeCompared.map((scr) => {
                      const cand = candidates.find((c) => c.id === scr.candidateId);
                      return (
                        <td key={scr.id} className="py-3.5 px-5 text-[#0F172A]">
                          {cand?.highestEducation || '—'}
                          {!blindMode && cand?.schoolName ? ` · ${cand.schoolName}` : ''}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-6 font-medium text-[#475569]">Matched Skills</td>
                    {activeCompared.map((scr) => (
                      <td key={scr.id} className="py-3.5 px-5 text-[#0F172A] leading-relaxed">
                        {scr.matchedSkills.join(' · ') || 'None'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-6 font-medium text-[#475569]">Missing Skills</td>
                    {activeCompared.map((scr) => (
                      <td key={scr.id} className="py-3.5 px-5 text-[#B91C1C] leading-relaxed">
                        {scr.missingSkills.join(' · ') || 'No critical gaps'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-6 font-medium text-[#475569]">Recruiter Decision</td>
                    {activeCompared.map((scr) => (
                      <td key={scr.id} className="py-3.5 px-5 capitalize font-medium text-[#0F172A]">
                        {scr.reviewStatus}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
