export type EmploymentType =
  | 'Full-time'
  | 'Part-time'
  | 'Contract'
  | 'Internship'
  | 'Hybrid'
  | 'Remote';

export type JobStatus = 'open' | 'paused' | 'closed';

export type SourceFileType = 'pdf' | 'docx' | 'txt' | 'paste' | 'sample';

export type RecommendationBand = 'Strong Match' | 'Good Fit' | 'Consider' | 'Low Fit';

export type ReviewStatus = 'pending' | 'shortlisted' | 'advance' | 'hold' | 'rejected';

export interface ExperienceEntry {
  title: string;
  company: string;
  duration: string;
  highlights: string;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  year: string;
  details: string;
}

export interface EvidenceQuote {
  requirement: string;
  quote: string;
  strength: 'strong' | 'partial' | 'missing';
}

export interface InterviewQuestion {
  focus: string;
  question: string;
  rationale: string;
}

export interface BiasAuditFlag {
  severity: 'info' | 'caution';
  category: string;
  message: string;
}

export interface AgentTraceStep {
  step: number;
  nodeName: string;
  purpose: string;
  durationMs: number;
  status: 'completed';
  outputSummary: string;
}

export interface EvaluationCheckResult {
  checkName: string;
  category: string;
  status: 'passed' | 'failed';
  latencyMs: number;
  detail: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoUrl: string;
  role: 'recruiter';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Job {
  id: string;
  ownerId: string;
  title: string;
  department: string;
  location: string;
  employmentType: EmploymentType;
  status: JobStatus;
  description: string;
  minYearsExperience: number;
  educationRequirement: string;
  mustHaveSkills: string[];
  niceToHaveSkills: string[];
  rubricSkillsWeight: number;
  rubricExperienceWeight: number;
  rubricEducationWeight: number;
  rubricAlignmentWeight: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Candidate {
  id: string;
  ownerId: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  summary: string;
  yearsExperience: number;
  highestEducation: string;
  schoolName: string;
  skills: string[];
  experience: ExperienceEntry[];
  education: EducationEntry[];
  certifications: string[];
  sourceFileName: string;
  sourceFileType: SourceFileType;
  rawTextExcerpt: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Screening {
  id: string;
  ownerId: string;
  jobId: string;
  jobTitle: string;
  candidateId: string;
  candidateName: string;
  candidateHeadline: string;
  overallScore: number;
  skillsScore: number;
  experienceScore: number;
  educationScore: number;
  alignmentScore: number;
  recommendationBand: RecommendationBand;
  executiveSummary: string;
  matchedSkills: string[];
  partialSkills: string[];
  missingSkills: string[];
  evidenceQuotes: EvidenceQuote[];
  strengths: string[];
  gaps: string[];
  interviewQuestions: InterviewQuestion[];
  biasAuditFlags: BiasAuditFlag[];
  agentTrace: AgentTraceStep[];
  reviewStatus: ReviewStatus;
  reviewerNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AuditLog {
  id: string;
  ownerId: string;
  screeningId: string;
  jobId: string;
  candidateId: string;
  candidateName: string;
  previousStatus: ReviewStatus;
  newStatus: ReviewStatus;
  note: string;
  reviewerEmail: string;
  createdAt?: unknown;
}

export interface EvaluationRun {
  id: string;
  ownerId: string;
  runLabel: string;
  totalChecks: number;
  passedChecks: number;
  failedChecks: number;
  avgLatencyMs: number;
  summary: string;
  results: EvaluationCheckResult[];
  createdAt?: unknown;
}

export type AppSection =
  | 'overview'
  | 'jobs'
  | 'candidates'
  | 'screening'
  | 'compare'
  | 'architecture';
