import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, Trash2, Upload, X } from 'lucide-react';
import type { Candidate, Screening } from '../lib/types';
import { maskCandidateName } from '../lib/validation';

interface CandidatesViewProps {
  candidates: Candidate[];
  screenings: Screening[];
  blindMode: boolean;
  onOpenUpload: () => void;
  onDeleteCandidate: (candidateId: string) => Promise<void>;
  onScreenCandidate: (candidateId: string) => void;
}

export function CandidatesView({
  candidates,
  screenings,
  blindMode,
  onOpenUpload,
  onDeleteCandidate,
  onScreenCandidate,
}: CandidatesViewProps) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates.filter((c) => {
      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.headline.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q)) ||
        c.location.toLowerCase().includes(q)
      );
    });
  }, [candidates, search]);

  const selected = candidates.find((c) => c.id === selectedId) || null;

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteCandidate(id);
      if (selectedId === id) setSelectedId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidates, skills, or roles..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md focus:border-[#1E40AF] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={onOpenUpload}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-md cursor-pointer whitespace-nowrap"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Resume</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-12 text-center">
          <p className="text-sm font-medium text-[#0F172A] mb-1">No candidates found</p>
          <p className="text-xs text-[#64748B] mb-5">
            Upload PDF, DOCX, or TXT resumes to build structured candidate profiles.
          </p>
          <button
            type="button"
            onClick={onOpenUpload}
            className="px-4 py-2 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-md cursor-pointer whitespace-nowrap"
          >
            Upload First Resume
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div
            className={`${
              selected ? 'xl:col-span-7' : 'xl:col-span-12'
            } bg-white border border-[#E4E7EC] rounded-lg overflow-hidden`}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E4E7EC] text-left text-xs text-[#64748B]">
                    <th className="py-3 px-6 font-medium">Candidate</th>
                    <th className="py-3 px-4 font-medium text-right">Experience</th>
                    <th className="py-3 px-4 font-medium">Top Skills</th>
                    <th className="py-3 px-4 font-medium">Source</th>
                    <th className="py-3 px-6 font-medium text-right">Screenings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC]">
                  {filtered.map((cand) => {
                    const active = selectedId === cand.id;
                    const count = screenings.filter((s) => s.candidateId === cand.id).length;
                    return (
                      <tr
                        key={cand.id}
                        onClick={() => setSelectedId(cand.id)}
                        className={`transition-colors cursor-pointer ${
                          active ? 'bg-[#EFF6FF]' : 'hover:bg-[#F7F8FA]'
                        }`}
                      >
                        <td className="py-3.5 px-6">
                          <p className="font-medium text-[#0F172A]">
                            {maskCandidateName(cand.id, cand.fullName, blindMode)}
                          </p>
                          <p className="text-xs text-[#64748B] truncate max-w-[240px]">
                            {cand.headline || 'Candidate profile'}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#0F172A] whitespace-nowrap">
                          {cand.yearsExperience} yrs
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#475569] max-w-[260px] truncate">
                          {cand.skills.slice(0, 4).join(', ') || '—'}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#64748B] uppercase font-mono whitespace-nowrap">
                          {cand.sourceFileType}
                        </td>
                        <td className="py-3.5 px-6 text-right font-mono tabular-nums text-[#475569] whitespace-nowrap">
                          {count}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {selected && (
            <aside className="xl:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4E7EC]">
                <div className="min-w-0">
                  <p className="text-xs text-[#64748B] mb-1">
                    {blindMode ? 'Identity masked for blind review' : selected.sourceFileName}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#0F172A]">
                    {maskCandidateName(selected.id, selected.fullName, blindMode)}
                  </h3>
                  <p className="text-sm text-[#475569] mt-0.5">{selected.headline}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close detail panel"
                  className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-md cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-[#64748B]">Experience</p>
                  <p className="font-mono font-medium text-[#0F172A] tabular-nums">
                    {selected.yearsExperience} years
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Education</p>
                  <p className="font-medium text-[#0F172A]">
                    {selected.highestEducation || 'Not specified'}
                  </p>
                </div>
                {!blindMode && (
                  <>
                    <div>
                      <p className="text-xs text-[#64748B]">Email</p>
                      <p className="text-[#0F172A] truncate">{selected.email || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#64748B]">Location</p>
                      <p className="text-[#0F172A] truncate">{selected.location || '—'}</p>
                    </div>
                  </>
                )}
              </div>

              <div>
                <p className="text-xs text-[#64748B] mb-1.5">Professional summary</p>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {selected.summary || 'No summary extracted.'}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#64748B] mb-1.5">
                  Extracted skills ({selected.skills.length})
                </p>
                <p className="text-sm text-[#0F172A] leading-relaxed">
                  {selected.skills.join(' · ') || '—'}
                </p>
              </div>

              {selected.experience.length > 0 && (
                <div>
                  <p className="text-xs text-[#64748B] mb-2">Experience history</p>
                  <div className="divide-y divide-[#E4E7EC] border-t border-b border-[#E4E7EC]">
                    {selected.experience.map((exp, idx) => (
                      <div key={idx} className="py-3">
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="text-sm font-medium text-[#0F172A]">{exp.title}</p>
                          <span className="text-xs font-mono text-[#64748B] tabular-nums whitespace-nowrap">
                            {exp.duration}
                          </span>
                        </div>
                        <p className="text-xs text-[#64748B] mb-1">
                          {blindMode ? 'Organization masked' : exp.company}
                        </p>
                        <p className="text-xs text-[#334155] leading-relaxed">{exp.highlights}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selected.education.length > 0 && (
                <div>
                  <p className="text-xs text-[#64748B] mb-1.5">Education</p>
                  <div className="space-y-2">
                    {selected.education.map((edu, idx) => (
                      <div key={idx} className="text-xs">
                        <p className="font-medium text-[#0F172A]">{edu.degree}</p>
                        <p className="text-[#64748B]">
                          {blindMode ? 'Institution masked' : edu.institution}
                          {!blindMode && edu.year ? ` · ${edu.year}` : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selected.certifications.length > 0 && (
                <div>
                  <p className="text-xs text-[#64748B] mb-1">Certifications</p>
                  <p className="text-xs text-[#0F172A]">{selected.certifications.join(' · ')}</p>
                </div>
              )}

              <div className="pt-4 border-t border-[#E4E7EC] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onScreenCandidate(selected.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-md cursor-pointer whitespace-nowrap"
                >
                  <span>Screen for Role</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(selected.id)}
                  disabled={deletingId === selected.id}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] border border-[#E4E7EC] rounded-md disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
