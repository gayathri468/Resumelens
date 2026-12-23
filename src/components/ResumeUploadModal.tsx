import React, { useRef, useState } from 'react';
import { CheckCircle2, FileText, Loader2, Upload, X } from 'lucide-react';
import type { Candidate } from '../lib/types';

interface ResumeUploadModalProps {
  open: boolean;
  onClose: () => void;
  onSaveCandidate: (parsed: Partial<Candidate>) => Promise<void>;
}

export function ResumeUploadModal({ open, onClose, onSaveCandidate }: ResumeUploadModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'file' | 'paste'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState('candidate-resume.txt');
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [parsedResult, setParsedResult] = useState<{
    candidate: Partial<Candidate>;
    parserDurationMs: number;
    extractionEngine: string;
  } | null>(null);

  if (!open) return null;

  const resetAll = () => {
    setSelectedFile(null);
    setRawText('');
    setParsedResult(null);
    setError('');
    setParsing(false);
    setSaving(false);
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    const ext = file.name.toLowerCase().split('.').pop();
    if (!ext || !['pdf', 'docx', 'txt'].includes(ext)) {
      setError('Please select a PDF, DOCX, or TXT resume file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File exceeds the 10 MB limit.');
      return;
    }
    setError('');
    setSelectedFile(file);
  };

  const handleParse = async () => {
    setError('');
    setParsing(true);
    try {
      let response: Response;
      if (mode === 'file') {
        if (!selectedFile) {
          throw new Error('Select a PDF, DOCX, or TXT file to parse.');
        }
        const formData = new FormData();
        formData.append('file', selectedFile);
        response = await fetch('/api/resumes/parse', {
          method: 'POST',
          body: formData,
        });
      } else {
        if (rawText.trim().length < 30) {
          throw new Error('Paste at least 30 characters of resume text.');
        }
        response = await fetch('/api/resumes/parse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rawText: rawText.trim(),
            fileName: fileName.trim() || 'pasted-resume.txt',
          }),
        });
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Resume parsing failed.');
      }
      setParsedResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to parse resume.');
    } finally {
      setParsing(false);
    }
  };

  const handleSave = async () => {
    if (!parsedResult) return;
    setSaving(true);
    setError('');
    try {
      await onSaveCandidate(parsedResult.candidate);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save candidate.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-resume-title"
        className="w-full max-w-2xl bg-white border border-[#E4E7EC] rounded-lg max-h-[90vh] flex flex-col"
      >
        <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between">
          <div>
            <h2 id="upload-resume-title" className="font-display text-lg font-semibold text-[#0F172A]">
              Upload &amp; Parse Resume
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Extract structured skills, experience, and education from PDF, DOCX, or TXT files.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {!parsedResult ? (
            <>
              <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-md">
                <button
                  type="button"
                  onClick={() => {
                    setMode('file');
                    setError('');
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'file'
                      ? 'bg-white text-[#0F172A]'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Upload File (PDF / DOCX / TXT)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('paste');
                    setError('');
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'paste'
                      ? 'bg-white text-[#0F172A]'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Paste Resume Text
                </button>
              </div>

              {mode === 'file' ? (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFileChange(e.dataTransfer.files?.[0]);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className="border border-dashed border-[#CBD5E1] hover:border-[#1E40AF] bg-[#F7F8FA] rounded-lg p-10 text-center cursor-pointer transition-colors"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt"
                    className="hidden"
                    onChange={(e) => handleFileChange(e.target.files?.[0])}
                  />
                  <Upload className="w-7 h-7 text-[#1E40AF] mx-auto mb-3" />
                  {selectedFile ? (
                    <div>
                      <p className="text-sm font-medium text-[#0F172A]">{selectedFile.name}</p>
                      <p className="text-xs text-[#64748B] mt-1 font-mono tabular-nums">
                        {(selectedFile.size / 1024).toFixed(1)} KB · Ready to parse
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm font-medium text-[#0F172A]">
                        Drop a resume here or click to browse
                      </p>
                      <p className="text-xs text-[#64748B] mt-1">
                        Supports PDF, DOCX, and TXT files up to 10 MB
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="paste-filename"
                      className="block text-xs font-medium text-[#475569] mb-1.5"
                    >
                      Source label
                    </label>
                    <input
                      id="paste-filename"
                      type="text"
                      value={fileName}
                      onChange={(e) => setFileName(e.target.value)}
                      placeholder="e.g. priya_nair_resume.txt"
                      className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white focus:border-[#1E40AF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="paste-text"
                      className="block text-xs font-medium text-[#475569] mb-1.5"
                    >
                      Resume text
                    </label>
                    <textarea
                      id="paste-text"
                      rows={9}
                      value={rawText}
                      onChange={(e) => setRawText(e.target.value)}
                      placeholder="Paste candidate resume content including summary, skills, work history, and education..."
                      className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md bg-white focus:border-[#1E40AF] focus:outline-none resize-y"
                    />
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4E7EC]">
                <div>
                  <div className="flex items-center gap-2 text-[#15803D] text-xs font-medium mb-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Extracted successfully</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-[#64748B]">
                      {parsedResult.parserDurationMs} ms
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                    {parsedResult.candidate.fullName}
                  </h3>
                  <p className="text-sm text-[#475569]">{parsedResult.candidate.headline}</p>
                </div>
                <span className="text-xs text-[#64748B] whitespace-nowrap">
                  {parsedResult.extractionEngine}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-[#64748B]">Experience</p>
                  <p className="font-medium text-[#0F172A] tabular-nums">
                    {parsedResult.candidate.yearsExperience ?? 0} years
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Education</p>
                  <p className="font-medium text-[#0F172A]">
                    {parsedResult.candidate.highestEducation || 'Not listed'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Email</p>
                  <p className="text-[#0F172A] truncate">
                    {parsedResult.candidate.email || 'Not listed'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Location</p>
                  <p className="text-[#0F172A]">
                    {parsedResult.candidate.location || 'Not listed'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-[#64748B] mb-1">Extracted summary</p>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {parsedResult.candidate.summary || 'No summary extracted.'}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#64748B] mb-1">
                  Extracted skills ({parsedResult.candidate.skills?.length || 0})
                </p>
                <p className="text-sm text-[#0F172A] leading-relaxed">
                  {parsedResult.candidate.skills?.length
                    ? parsedResult.candidate.skills.join(' · ')
                    : 'No explicit skills listed.'}
                </p>
              </div>

              {parsedResult.candidate.experience && parsedResult.candidate.experience.length > 0 && (
                <div>
                  <p className="text-xs text-[#64748B] mb-2">
                    Roles identified ({parsedResult.candidate.experience.length})
                  </p>
                  <div className="divide-y divide-[#E4E7EC] border-t border-b border-[#E4E7EC]">
                    {parsedResult.candidate.experience.slice(0, 4).map((exp, i) => (
                      <div key={i} className="py-2.5 flex items-baseline justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#0F172A] truncate">{exp.title}</p>
                          <p className="text-xs text-[#64748B] truncate">{exp.company}</p>
                        </div>
                        <span className="text-xs text-[#64748B] font-mono tabular-nums whitespace-nowrap">
                          {exp.duration}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {error && (
            <p className="text-sm text-[#B91C1C]" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#E4E7EC] flex items-center justify-between gap-3 bg-[#F7F8FA] rounded-b-lg">
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <FileText className="w-3.5 h-3.5" />
            <span>Extracted fields remain editable and privately stored</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {parsedResult ? (
              <>
                <button
                  type="button"
                  onClick={() => setParsedResult(null)}
                  className="px-4 py-2 text-sm font-medium text-[#475569] hover:text-[#0F172A] border border-[#E4E7EC] bg-white rounded-md cursor-pointer whitespace-nowrap"
                >
                  Parse Another
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-md cursor-pointer whitespace-nowrap"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{saving ? 'Saving...' : 'Save Candidate'}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-sm font-medium text-[#475569] hover:text-[#0F172A] border border-[#E4E7EC] bg-white rounded-md cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleParse}
                  disabled={parsing}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-md cursor-pointer whitespace-nowrap"
                >
                  {parsing && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{parsing ? 'Extracting...' : 'Extract Profile'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
