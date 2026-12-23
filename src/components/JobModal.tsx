import React, { useEffect, useState } from 'react';
import { ListChecks, Loader2, X } from 'lucide-react';
import type { EmploymentType, Job, JobStatus } from '../lib/types';
import { normalizeWeights } from '../lib/validation';

interface JobModalProps {
  open: boolean;
  editingJob: Job | null;
  onClose: () => void;
  onSave: (job: Partial<Job>, existingId?: string) => Promise<void>;
}

export function JobModal({ open, editingJob, onClose, onSave }: JobModalProps) {
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [location, setLocation] = useState('Remote');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('Full-time');
  const [status, setStatus] = useState<JobStatus>('open');
  const [description, setDescription] = useState('');
  const [minYearsExperience, setMinYearsExperience] = useState(2);
  const [educationRequirement, setEducationRequirement] = useState("Bachelor's degree or equivalent");
  const [mustHaveInput, setMustHaveInput] = useState('');
  const [niceToHaveInput, setNiceToHaveInput] = useState('');
  const [skillsW, setSkillsW] = useState(45);
  const [expW, setExpW] = useState(25);
  const [eduW, setEduW] = useState(15);
  const [alignW, setAlignW] = useState(15);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      if (editingJob) {
        setTitle(editingJob.title);
        setDepartment(editingJob.department);
        setLocation(editingJob.location);
        setEmploymentType(editingJob.employmentType);
        setStatus(editingJob.status);
        setDescription(editingJob.description);
        setMinYearsExperience(editingJob.minYearsExperience);
        setEducationRequirement(editingJob.educationRequirement);
        setMustHaveInput(editingJob.mustHaveSkills.join(', '));
        setNiceToHaveInput(editingJob.niceToHaveSkills.join(', '));
        setSkillsW(editingJob.rubricSkillsWeight);
        setExpW(editingJob.rubricExperienceWeight);
        setEduW(editingJob.rubricEducationWeight);
        setAlignW(editingJob.rubricAlignmentWeight);
      } else {
        setTitle('');
        setDepartment('Engineering');
        setLocation('Remote');
        setEmploymentType('Full-time');
        setStatus('open');
        setDescription('');
        setMinYearsExperience(2);
        setEducationRequirement("Bachelor's degree or equivalent");
        setMustHaveInput('');
        setNiceToHaveInput('');
        setSkillsW(45);
        setExpW(25);
        setEduW(15);
        setAlignW(15);
      }
      setError('');
    }
  }, [open, editingJob]);

  if (!open) return null;

  const normalized = normalizeWeights(skillsW, expW, eduW, alignW);

  const handleAnalyze = async () => {
    if (title.trim().length < 2 || description.trim().length < 20) {
      setError('Enter a job title and at least 20 characters of description first.');
      return;
    }
    setAnalyzing(true);
    setError('');
    try {
      const res = await fetch('/api/jobs/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), description: description.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not extract job requirements.');
      }
      setMustHaveInput((data.mustHaveSkills || []).join(', '));
      setNiceToHaveInput((data.niceToHaveSkills || []).join(', '));
      setMinYearsExperience(Number(data.minYearsExperience) || 0);
      if (data.educationRequirement) setEducationRequirement(data.educationRequirement);
      if (data.suggestedDepartment) setDepartment(data.suggestedDepartment);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Requirement extraction failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2 || description.trim().length < 10) {
      setError('Provide a valid title and role description.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(
        {
          title: title.trim(),
          department: department.trim() || 'Engineering',
          location: location.trim() || 'Remote',
          employmentType,
          status,
          description: description.trim(),
          minYearsExperience: Number(minYearsExperience) || 0,
          educationRequirement: educationRequirement.trim(),
          mustHaveSkills: mustHaveInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          niceToHaveSkills: niceToHaveInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          ...normalized,
        },
        editingJob?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save job role.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45">
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-modal-title"
        className="w-full max-w-2xl bg-white border border-[#E4E7EC] rounded-lg max-h-[90vh] flex flex-col"
      >
        <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between">
          <div>
            <h2 id="job-modal-title" className="font-display text-lg font-semibold text-[#0F172A]">
              {editingJob ? 'Edit Job Role' : 'Create Job Role'}
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Define structured requirements and customize the screening rubric weights.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="job-title" className="block text-xs font-medium text-[#475569] mb-1.5">
                Role title
              </label>
              <input
                id="job-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Applied AI Engineer"
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md focus:border-[#1E40AF] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="job-dept" className="block text-xs font-medium text-[#475569] mb-1.5">
                Department
              </label>
              <input
                id="job-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md focus:border-[#1E40AF] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="job-loc" className="block text-xs font-medium text-[#475569] mb-1.5">
                Location
              </label>
              <input
                id="job-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md focus:border-[#1E40AF] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="job-type" className="block text-xs font-medium text-[#475569] mb-1.5">
                Employment type
              </label>
              <select
                id="job-type"
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white focus:border-[#1E40AF] focus:outline-none"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
              </select>
            </div>

            <div>
              <label htmlFor="job-status" className="block text-xs font-medium text-[#475569] mb-1.5">
                Status
              </label>
              <select
                id="job-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as JobStatus)}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md bg-white focus:border-[#1E40AF] focus:outline-none"
              >
                <option value="open">Open</option>
                <option value="paused">Paused</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="job-desc" className="text-xs font-medium text-[#475569]">
                Job description
              </label>
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#1E40AF] hover:bg-[#EFF6FF] rounded transition-colors cursor-pointer whitespace-nowrap"
              >
                {analyzing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ListChecks className="w-3.5 h-3.5" />
                )}
                <span>{analyzing ? 'Analyzing...' : 'Extract Requirements'}</span>
              </button>
            </div>
            <textarea
              id="job-desc"
              rows={5}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste the complete job description including responsibilities and qualifications..."
              className="w-full px-3 py-2.5 text-sm border border-[#E4E7EC] rounded-md focus:border-[#1E40AF] focus:outline-none resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="job-exp" className="block text-xs font-medium text-[#475569] mb-1.5">
                Minimum years experience
              </label>
              <input
                id="job-exp"
                type="number"
                min={0}
                max={40}
                step={0.5}
                value={minYearsExperience}
                onChange={(e) => setMinYearsExperience(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md font-mono tabular-nums focus:border-[#1E40AF] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="job-edu" className="block text-xs font-medium text-[#475569] mb-1.5">
                Education requirement
              </label>
              <input
                id="job-edu"
                value={educationRequirement}
                onChange={(e) => setEducationRequirement(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md focus:border-[#1E40AF] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="job-must" className="block text-xs font-medium text-[#475569] mb-1.5">
                Required skills (comma-separated)
              </label>
              <input
                id="job-must"
                value={mustHaveInput}
                onChange={(e) => setMustHaveInput(e.target.value)}
                placeholder="Python, LLMs, Prompt Engineering, NLP, GCP"
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md focus:border-[#1E40AF] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="job-nice" className="block text-xs font-medium text-[#475569] mb-1.5">
                Preferred skills (comma-separated)
              </label>
              <input
                id="job-nice"
                value={niceToHaveInput}
                onChange={(e) => setNiceToHaveInput(e.target.value)}
                placeholder="Vertex AI, LangGraph, React, TypeScript"
                className="w-full px-3 py-2 text-sm border border-[#E4E7EC] rounded-md focus:border-[#1E40AF] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4E7EC]">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-[#0F172A]">Screening Rubric Weights</p>
              <span className="text-xs font-mono tabular-nums text-[#64748B]">
                Normalized total: 100%
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <label className="text-xs text-[#475569]">
                <span className="flex justify-between mb-1">
                  <span>Skills</span>
                  <span className="font-mono tabular-nums text-[#0F172A]">
                    {normalized.rubricSkillsWeight}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={skillsW}
                  onChange={(e) => setSkillsW(Number(e.target.value))}
                  className="w-full accent-[#1E40AF]"
                />
              </label>
              <label className="text-xs text-[#475569]">
                <span className="flex justify-between mb-1">
                  <span>Experience</span>
                  <span className="font-mono tabular-nums text-[#0F172A]">
                    {normalized.rubricExperienceWeight}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={expW}
                  onChange={(e) => setExpW(Number(e.target.value))}
                  className="w-full accent-[#1E40AF]"
                />
              </label>
              <label className="text-xs text-[#475569]">
                <span className="flex justify-between mb-1">
                  <span>Education</span>
                  <span className="font-mono tabular-nums text-[#0F172A]">
                    {normalized.rubricEducationWeight}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={eduW}
                  onChange={(e) => setEduW(Number(e.target.value))}
                  className="w-full accent-[#1E40AF]"
                />
              </label>
              <label className="text-xs text-[#475569]">
                <span className="flex justify-between mb-1">
                  <span>Alignment</span>
                  <span className="font-mono tabular-nums text-[#0F172A]">
                    {normalized.rubricAlignmentWeight}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={alignW}
                  onChange={(e) => setAlignW(Number(e.target.value))}
                  className="w-full accent-[#1E40AF]"
                />
              </label>
            </div>
          </div>

          {error && (
            <p className="text-sm text-[#B91C1C]" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#E4E7EC] flex items-center justify-end gap-2 bg-[#F7F8FA] rounded-b-lg">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#475569] hover:text-[#0F172A] border border-[#E4E7EC] bg-white rounded-md cursor-pointer whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-md cursor-pointer whitespace-nowrap"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{saving ? 'Saving...' : editingJob ? 'Save Changes' : 'Create Job'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
