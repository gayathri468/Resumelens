import type {
  Candidate,
  EmploymentType,
  EvaluationRun,
  Job,
  JobStatus,
  RecommendationBand,
  ReviewStatus,
  Screening,
  SourceFileType,
} from './types';

export const LIMITS = {
  idMax: 128,
  displayNameMax: 120,
  emailMax: 200,
  phoneMax: 60,
  locationMax: 140,
  titleMax: 160,
  departmentMax: 100,
  jobDescriptionMax: 12000,
  educationReqMax: 200,
  headlineMax: 220,
  summaryMax: 2000,
  schoolNameMax: 200,
  fileNameMax: 255,
  rawTextMax: 8000,
  executiveSummaryMax: 2500,
  reviewerNotesMax: 2000,
  auditNoteMax: 1000,
  runLabelMax: 120,
  evalSummaryMax: 1000,
  mustHaveSkillsMax: 25,
  niceToHaveSkillsMax: 25,
  candidateSkillsMax: 40,
  experienceMax: 15,
  educationMax: 10,
  certificationsMax: 15,
  matchedSkillsMax: 30,
  partialSkillsMax: 20,
  missingSkillsMax: 25,
  evidenceQuotesMax: 15,
  strengthsMax: 10,
  gapsMax: 10,
  interviewQuestionsMax: 10,
  biasFlagsMax: 10,
  agentTraceMax: 10,
  evalResultsMax: 15,
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export function clampStr(val: unknown, max: number, fallback = ''): string {
  const s = typeof val === 'string' ? val.trim() : fallback;
  return s.slice(0, max);
}

export function clampNum(val: unknown, min: number, max: number, fallback = 0): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n * 10) / 10));
}

export function clampStrArray(val: unknown, maxItems: number, itemMaxLen = 80): string[] {
  if (!Array.isArray(val)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of val) {
    const cleaned = clampStr(item, itemMaxLen);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function generateSafeId(prefix: string): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12) || 'doc';
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 14) + Date.now().toString(36);
  return `${safePrefix}_${rand}`.slice(0, LIMITS.idMax);
}

export function normalizeEmploymentType(val: unknown): EmploymentType {
  const allowed: EmploymentType[] = [
    'Full-time',
    'Part-time',
    'Contract',
    'Internship',
    'Hybrid',
    'Remote',
  ];
  return allowed.includes(val as EmploymentType) ? (val as EmploymentType) : 'Full-time';
}

export function normalizeJobStatus(val: unknown): JobStatus {
  const allowed: JobStatus[] = ['open', 'paused', 'closed'];
  return allowed.includes(val as JobStatus) ? (val as JobStatus) : 'open';
}

export function normalizeSourceType(val: unknown): SourceFileType {
  const allowed: SourceFileType[] = ['pdf', 'docx', 'txt', 'paste', 'sample'];
  return allowed.includes(val as SourceFileType) ? (val as SourceFileType) : 'paste';
}

export function normalizeBand(val: unknown, score?: number): RecommendationBand {
  const allowed: RecommendationBand[] = ['Strong Match', 'Good Fit', 'Consider', 'Low Fit'];
  if (allowed.includes(val as RecommendationBand)) return val as RecommendationBand;
  const s = typeof score === 'number' ? score : 0;
  if (s >= 82) return 'Strong Match';
  if (s >= 68) return 'Good Fit';
  if (s >= 50) return 'Consider';
  return 'Low Fit';
}

export function normalizeReviewStatus(val: unknown): ReviewStatus {
  const allowed: ReviewStatus[] = ['pending', 'shortlisted', 'advance', 'hold', 'rejected'];
  return allowed.includes(val as ReviewStatus) ? (val as ReviewStatus) : 'pending';
}

export function normalizeWeights(
  skills: number,
  experience: number,
  education: number,
  alignment: number
): {
  rubricSkillsWeight: number;
  rubricExperienceWeight: number;
  rubricEducationWeight: number;
  rubricAlignmentWeight: number;
} {
  const vals = [
    Math.max(0, Math.round(skills)),
    Math.max(0, Math.round(experience)),
    Math.max(0, Math.round(education)),
    Math.max(0, Math.round(alignment)),
  ];
  const sum = vals.reduce((a, b) => a + b, 0);
  if (sum === 0) {
    return {
      rubricSkillsWeight: 45,
      rubricExperienceWeight: 25,
      rubricEducationWeight: 15,
      rubricAlignmentWeight: 15,
    };
  }
  const scaled = vals.map((v) => Math.floor((v / sum) * 100));
  let remainder = 100 - scaled.reduce((a, b) => a + b, 0);
  let idx = 0;
  while (remainder > 0) {
    scaled[idx % 4] += 1;
    remainder -= 1;
    idx += 1;
  }
  return {
    rubricSkillsWeight: scaled[0],
    rubricExperienceWeight: scaled[1],
    rubricEducationWeight: scaled[2],
    rubricAlignmentWeight: scaled[3],
  };
}

export function sanitizeJobPayload(
  raw: Partial<Job>,
  id: string,
  ownerId: string
): Omit<Job, 'createdAt' | 'updatedAt'> {
  const weights = normalizeWeights(
    raw.rubricSkillsWeight ?? 45,
    raw.rubricExperienceWeight ?? 25,
    raw.rubricEducationWeight ?? 15,
    raw.rubricAlignmentWeight ?? 15
  );
  return {
    id: clampStr(id, LIMITS.idMax),
    ownerId: clampStr(ownerId, LIMITS.idMax),
    title: clampStr(raw.title, LIMITS.titleMax) || 'Untitled Role',
    department: clampStr(raw.department, LIMITS.departmentMax) || 'Engineering',
    location: clampStr(raw.location, LIMITS.locationMax) || 'Remote',
    employmentType: normalizeEmploymentType(raw.employmentType),
    status: normalizeJobStatus(raw.status),
    description: clampStr(raw.description, LIMITS.jobDescriptionMax) || 'Role description pending.',
    minYearsExperience: clampNum(raw.minYearsExperience, 0, 40, 0),
    educationRequirement:
      clampStr(raw.educationRequirement, LIMITS.educationReqMax) || "Bachelor's degree or equivalent",
    mustHaveSkills: clampStrArray(raw.mustHaveSkills, LIMITS.mustHaveSkillsMax, 80),
    niceToHaveSkills: clampStrArray(raw.niceToHaveSkills, LIMITS.niceToHaveSkillsMax, 80),
    ...weights,
  };
}

export function sanitizeCandidatePayload(
  raw: Partial<Candidate>,
  id: string,
  ownerId: string
): Omit<Candidate, 'createdAt' | 'updatedAt'> {
  const experience = Array.isArray(raw.experience)
    ? raw.experience.slice(0, LIMITS.experienceMax).map((e) => ({
        title: clampStr(e?.title, 120) || 'Role',
        company: clampStr(e?.company, 120) || 'Organization',
        duration: clampStr(e?.duration, 60),
        highlights: clampStr(e?.highlights, 600),
      }))
    : [];
  const education = Array.isArray(raw.education)
    ? raw.education.slice(0, LIMITS.educationMax).map((e) => ({
        degree: clampStr(e?.degree, 140) || 'Degree',
        institution: clampStr(e?.institution, 160) || 'Institution',
        year: clampStr(e?.year, 30),
        details: clampStr(e?.details, 300),
      }))
    : [];
  return {
    id: clampStr(id, LIMITS.idMax),
    ownerId: clampStr(ownerId, LIMITS.idMax),
    fullName: clampStr(raw.fullName, LIMITS.titleMax) || 'Unnamed Candidate',
    email: clampStr(raw.email, LIMITS.emailMax),
    phone: clampStr(raw.phone, LIMITS.phoneMax),
    location: clampStr(raw.location, LIMITS.locationMax),
    headline: clampStr(raw.headline, LIMITS.headlineMax),
    summary: clampStr(raw.summary, LIMITS.summaryMax),
    yearsExperience: clampNum(raw.yearsExperience, 0, 50, 0),
    highestEducation: clampStr(raw.highestEducation, LIMITS.educationReqMax),
    schoolName: clampStr(raw.schoolName, LIMITS.schoolNameMax),
    skills: clampStrArray(raw.skills, LIMITS.candidateSkillsMax, 80),
    experience,
    education,
    certifications: clampStrArray(raw.certifications, LIMITS.certificationsMax, 120),
    sourceFileName: clampStr(raw.sourceFileName, LIMITS.fileNameMax) || 'resume.txt',
    sourceFileType: normalizeSourceType(raw.sourceFileType),
    rawTextExcerpt: clampStr(raw.rawTextExcerpt, LIMITS.rawTextMax),
  };
}

export function sanitizeScreeningPayload(
  raw: Partial<Screening>,
  id: string,
  ownerId: string
): Omit<Screening, 'createdAt' | 'updatedAt'> {
  const overallScore = clampNum(raw.overallScore, 0, 100, 0);
  return {
    id: clampStr(id, LIMITS.idMax),
    ownerId: clampStr(ownerId, LIMITS.idMax),
    jobId: clampStr(raw.jobId, LIMITS.idMax),
    jobTitle: clampStr(raw.jobTitle, LIMITS.titleMax),
    candidateId: clampStr(raw.candidateId, LIMITS.idMax),
    candidateName: clampStr(raw.candidateName, LIMITS.titleMax),
    candidateHeadline: clampStr(raw.candidateHeadline, LIMITS.headlineMax),
    overallScore,
    skillsScore: clampNum(raw.skillsScore, 0, 100, 0),
    experienceScore: clampNum(raw.experienceScore, 0, 100, 0),
    educationScore: clampNum(raw.educationScore, 0, 100, 0),
    alignmentScore: clampNum(raw.alignmentScore, 0, 100, 0),
    recommendationBand: normalizeBand(raw.recommendationBand, overallScore),
    executiveSummary: clampStr(raw.executiveSummary, LIMITS.executiveSummaryMax),
    matchedSkills: clampStrArray(raw.matchedSkills, LIMITS.matchedSkillsMax, 80),
    partialSkills: clampStrArray(raw.partialSkills, LIMITS.partialSkillsMax, 80),
    missingSkills: clampStrArray(raw.missingSkills, LIMITS.missingSkillsMax, 80),
    evidenceQuotes: Array.isArray(raw.evidenceQuotes)
      ? raw.evidenceQuotes.slice(0, LIMITS.evidenceQuotesMax).map((q) => ({
          requirement: clampStr(q?.requirement, 140),
          quote: clampStr(q?.quote, 400),
          strength:
            q?.strength === 'strong' || q?.strength === 'partial' || q?.strength === 'missing'
              ? q.strength
              : 'partial',
        }))
      : [],
    strengths: clampStrArray(raw.strengths, LIMITS.strengthsMax, 300),
    gaps: clampStrArray(raw.gaps, LIMITS.gapsMax, 300),
    interviewQuestions: Array.isArray(raw.interviewQuestions)
      ? raw.interviewQuestions.slice(0, LIMITS.interviewQuestionsMax).map((q) => ({
          focus: clampStr(q?.focus, 100),
          question: clampStr(q?.question, 350),
          rationale: clampStr(q?.rationale, 250),
        }))
      : [],
    biasAuditFlags: Array.isArray(raw.biasAuditFlags)
      ? raw.biasAuditFlags.slice(0, LIMITS.biasFlagsMax).map((f) => ({
          severity: f?.severity === 'caution' ? 'caution' : 'info',
          category: clampStr(f?.category, 80),
          message: clampStr(f?.message, 300),
        }))
      : [],
    agentTrace: Array.isArray(raw.agentTrace)
      ? raw.agentTrace.slice(0, LIMITS.agentTraceMax).map((t, i) => ({
          step: clampNum(t?.step, 1, 10, i + 1),
          nodeName: clampStr(t?.nodeName, 100),
          purpose: clampStr(t?.purpose, 200),
          durationMs: clampNum(t?.durationMs, 0, 120000, 0),
          status: 'completed',
          outputSummary: clampStr(t?.outputSummary, 400),
        }))
      : [],
    reviewStatus: normalizeReviewStatus(raw.reviewStatus),
    reviewerNotes: clampStr(raw.reviewerNotes, LIMITS.reviewerNotesMax),
  };
}

export function sanitizeEvaluationPayload(
  raw: Partial<EvaluationRun>,
  id: string,
  ownerId: string
): Omit<EvaluationRun, 'createdAt'> {
  return {
    id: clampStr(id, LIMITS.idMax),
    ownerId: clampStr(ownerId, LIMITS.idMax),
    runLabel: clampStr(raw.runLabel, LIMITS.runLabelMax) || 'System Evaluation Run',
    totalChecks: clampNum(raw.totalChecks, 0, 50, 0),
    passedChecks: clampNum(raw.passedChecks, 0, 50, 0),
    failedChecks: clampNum(raw.failedChecks, 0, 50, 0),
    avgLatencyMs: clampNum(raw.avgLatencyMs, 0, 120000, 0),
    summary: clampStr(raw.summary, LIMITS.evalSummaryMax),
    results: Array.isArray(raw.results)
      ? raw.results.slice(0, LIMITS.evalResultsMax).map((r) => ({
          checkName: clampStr(r?.checkName, 100),
          category: clampStr(r?.category, 60),
          status: r?.status === 'passed' ? 'passed' : 'failed',
          latencyMs: clampNum(r?.latencyMs, 0, 120000, 0),
          detail: clampStr(r?.detail, 350),
        }))
      : [],
  };
}

export function maskCandidateName(candidateId: string, fullName: string, blindMode: boolean): string {
  if (!blindMode) return fullName;
  const code = candidateId.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase() || '0000';
  return `Candidate #${code}`;
}

export function formatFirestoreDate(value: unknown): string {
  if (!value) return 'Just now';
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    const fn = (value as { toDate: () => Date }).toDate;
    if (typeof fn === 'function') {
      return fn().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
  }
  if (value instanceof Date) {
    return value.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  return 'Recently';
}
