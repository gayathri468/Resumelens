import type { Candidate, Job, Screening } from './types';

// Strictly 9 total docs (2 jobs + 4 candidates + 3 screenings), triggered ONLY on explicit user click.
export function buildSampleDataset(uid: string): {
  jobs: Job[];
  candidates: Candidate[];
  screenings: Screening[];
} {
  const suffix = uid.slice(0, 6).replace(/[^a-zA-Z0-9]/g, '') || 'demo';
  const job1Id = `job_aiml_${suffix}`;
  const job2Id = `job_fs_${suffix}`;

  const cand1Id = `cand_maya_${suffix}`;
  const cand2Id = `cand_arjun_${suffix}`;
  const cand3Id = `cand_elena_${suffix}`;
  const cand4Id = `cand_david_${suffix}`;

  const jobs: Job[] = [
    {
      id: job1Id,
      ownerId: uid,
      title: 'Applied AI Engineer',
      department: 'AI Platform',
      location: 'Bengaluru / Hybrid',
      employmentType: 'Full-time',
      status: 'open',
      description:
        'Design and ship production LLM-powered document processing and candidate matching pipelines on Google Cloud Platform. Responsibilities include prompt engineering, structured extraction using Python and TypeScript, evaluation harness design, latency optimization, and building human-in-the-loop review workflows with responsible AI safeguards.',
      minYearsExperience: 3,
      educationRequirement: "Bachelor's or Master's in Computer Science, Data Science, or equivalent",
      mustHaveSkills: [
        'Python',
        'LLMs',
        'Prompt Engineering',
        'Google Cloud Platform',
        'NLP',
        'REST APIs',
      ],
      niceToHaveSkills: ['Vertex AI', 'TypeScript', 'LangGraph', 'React', 'Evaluation Frameworks'],
      rubricSkillsWeight: 45,
      rubricExperienceWeight: 25,
      rubricEducationWeight: 15,
      rubricAlignmentWeight: 15,
    },
    {
      id: job2Id,
      ownerId: uid,
      title: 'Senior Full-Stack Engineer',
      department: 'Product Engineering',
      location: 'Remote',
      employmentType: 'Full-time',
      status: 'open',
      description:
        'Build responsive enterprise recruitment workflows with React, TypeScript, Tailwind CSS, and Node.js backend APIs. Partner with product and ML engineers to surface explainable screening insights, accessible data grids, and secure multi-user Firestore persistence.',
      minYearsExperience: 4,
      educationRequirement: "Bachelor's degree in Computer Science or equivalent experience",
      mustHaveSkills: ['React', 'TypeScript', 'Node.js', 'Tailwind CSS', 'API Design'],
      niceToHaveSkills: ['Firebase', 'Accessibility', 'Automated Testing', 'Vite'],
      rubricSkillsWeight: 40,
      rubricExperienceWeight: 30,
      rubricEducationWeight: 10,
      rubricAlignmentWeight: 20,
    },
  ];

  const candidates: Candidate[] = [
    {
      id: cand1Id,
      ownerId: uid,
      fullName: 'Maya Krishnan',
      email: 'maya.krishnan@example.com',
      phone: '+91 98450 21044',
      location: 'Bengaluru, India',
      headline: 'Machine Learning & NLP Engineer',
      summary:
        'Applied ML engineer with 4.5 years building document parsing pipelines, RAG evaluation suites, and multi-step agent workflows on Google Cloud and Vertex AI.',
      yearsExperience: 4.5,
      highestEducation: 'M.S. in Data Science',
      schoolName: 'IISc Bengaluru',
      skills: [
        'Python',
        'LLMs',
        'Prompt Engineering',
        'Google Cloud Platform',
        'Vertex AI',
        'NLP',
        'LangGraph',
        'TypeScript',
        'REST APIs',
        'Evaluation Frameworks',
      ],
      experience: [
        {
          title: 'Applied AI Engineer',
          company: 'Veridian Systems',
          duration: '2023 – Present',
          highlights:
            'Led design of a structured PDF/DOCX extraction service processing 18,000 documents weekly using Python and Vertex AI; reduced manual triage time by 62%.',
        },
        {
          title: 'NLP Software Engineer',
          company: 'ClearPath Analytics',
          duration: '2021 – 2023',
          highlights:
            'Built rubric-based semantic matching pipelines and bias auditing checklists for enterprise HR customers.',
        },
      ],
      education: [
        {
          degree: 'M.S. in Data Science',
          institution: 'IISc Bengaluru',
          year: '2021',
          details: 'Focus on natural language processing and interpretable scoring systems.',
        },
      ],
      certifications: ['Google Cloud Professional Machine Learning Engineer'],
      sourceFileName: 'maya_krishnan_cv.pdf',
      sourceFileType: 'sample',
      rawTextExcerpt:
        'Maya Krishnan — Applied AI Engineer with 4.5 years experience in Python, LLMs, Prompt Engineering, Vertex AI, NLP, LangGraph, REST APIs, and responsible AI evaluation suites on Google Cloud Platform.',
    },
    {
      id: cand2Id,
      ownerId: uid,
      fullName: 'Arjun Deshmukh',
      email: 'arjun.d@example.com',
      phone: '+91 98201 44519',
      location: 'Pune, India',
      headline: 'Backend & Cloud Platform Engineer',
      summary:
        'Backend engineer with 3 years of Python and cloud API development, exploring applied LLM workflows and NLP document indexing.',
      yearsExperience: 3,
      highestEducation: 'B.Tech in Computer Science',
      schoolName: 'COEP Technological University',
      skills: ['Python', 'REST APIs', 'Google Cloud Platform', 'Docker', 'SQL', 'NLP', 'FastAPI'],
      experience: [
        {
          title: 'Backend Engineer',
          company: 'Northstar Logistics',
          duration: '2023 – Present',
          highlights:
            'Maintained Python FastAPI ingestion microservices on Google Cloud Run handling 40k daily webhook events.',
        },
        {
          title: 'Software Engineer',
          company: 'Gridware Labs',
          duration: '2022 – 2023',
          highlights:
            'Implemented PDF invoice OCR ingestion and basic keyword extraction utilities.',
        },
      ],
      education: [
        {
          degree: 'B.Tech in Computer Science',
          institution: 'COEP Technological University',
          year: '2022',
          details: 'Coursework in algorithms, databases, and machine learning.',
        },
      ],
      certifications: ['Google Cloud Associate Cloud Engineer'],
      sourceFileName: 'arjun_deshmukh_resume.docx',
      sourceFileType: 'sample',
      rawTextExcerpt:
        'Arjun Deshmukh — Backend Engineer (3 yrs) building Python FastAPI microservices on Google Cloud Platform with PDF OCR ingestion and SQL.',
    },
    {
      id: cand3Id,
      ownerId: uid,
      fullName: 'Elena Alvarez',
      email: 'elena.alvarez@example.com',
      phone: '+1 415 555 0198',
      location: 'Austin, TX',
      headline: 'Senior Product Frontend Engineer',
      summary:
        'Full-stack UI specialist with 5 years crafting accessible enterprise React/TypeScript applications, design systems, and Node.js API integrations.',
      yearsExperience: 5,
      highestEducation: 'B.S. in Software Engineering',
      schoolName: 'UT Austin',
      skills: [
        'React',
        'TypeScript',
        'Tailwind CSS',
        'Node.js',
        'API Design',
        'Firebase',
        'Accessibility',
        'Vite',
      ],
      experience: [
        {
          title: 'Senior Frontend Engineer',
          company: 'Meridian Workforce',
          duration: '2022 – Present',
          highlights:
            'Architected a recruiter dashboard serving 12,000 weekly active users with WCAG AA data grids and sub-150ms client filtering.',
        },
        {
          title: 'Software Engineer',
          company: 'SignalFlow',
          duration: '2020 – 2022',
          highlights:
            'Delivered REST API endpoints in Node.js/Express and migrated legacy views to TypeScript and Vite.',
        },
      ],
      education: [
        {
          degree: 'B.S. in Software Engineering',
          institution: 'UT Austin',
          year: '2020',
          details: 'Human-Computer Interaction concentration.',
        },
      ],
      certifications: ['W3C Web Accessibility Specialist'],
      sourceFileName: 'elena_alvarez_portfolio_cv.pdf',
      sourceFileType: 'sample',
      rawTextExcerpt:
        'Elena Alvarez — Senior Frontend Engineer (5 yrs) specializing in React, TypeScript, Tailwind CSS, Node.js, Firebase, Vite, and WCAG AA accessibility.',
    },
    {
      id: cand4Id,
      ownerId: uid,
      fullName: 'David Okafor',
      email: 'david.okafor@example.com',
      phone: '+44 20 7946 0912',
      location: 'London, UK',
      headline: 'Data Analyst & Business Intelligence Specialist',
      summary:
        'Quantitative analyst with 2 years building executive dashboards, SQL pipelines, and KPI forecasting reports.',
      yearsExperience: 2,
      highestEducation: 'B.Sc. in Mathematics & Economics',
      schoolName: 'University of Leeds',
      skills: ['SQL', 'Python', 'Data Visualization', 'Excel', 'Statistics', 'Tableau'],
      experience: [
        {
          title: 'Data Analyst',
          company: 'Harbor Retail Group',
          duration: '2024 – Present',
          highlights:
            'Automated weekly sales cohort reporting in Python and SQL, reducing analyst prep time by 8 hours per week.',
        },
      ],
      education: [
        {
          degree: 'B.Sc. in Mathematics & Economics',
          institution: 'University of Leeds',
          year: '2023',
          details: 'First-class honours.',
        },
      ],
      certifications: [],
      sourceFileName: 'david_okafor_cv.docx',
      sourceFileType: 'sample',
      rawTextExcerpt:
        'David Okafor — Data Analyst (2 yrs) experienced in SQL, Python, statistics, and BI dashboards.',
    },
  ];

  const screenings: Screening[] = [
    {
      id: `scr_maya_aiml_${suffix}`,
      ownerId: uid,
      jobId: job1Id,
      jobTitle: 'Applied AI Engineer',
      candidateId: cand1Id,
      candidateName: 'Maya Krishnan',
      candidateHeadline: 'Machine Learning & NLP Engineer',
      overallScore: 93,
      skillsScore: 96,
      experienceScore: 92,
      educationScore: 95,
      alignmentScore: 86,
      recommendationBand: 'Strong Match',
      executiveSummary:
        'Strong evidence-backed alignment across core LLM extraction, Vertex AI deployment, and responsible AI evaluation workflows. Recommended for human-reviewed technical interview.',
      matchedSkills: [
        'Python',
        'LLMs',
        'Prompt Engineering',
        'Google Cloud Platform',
        'NLP',
        'REST APIs',
        'Vertex AI',
        'LangGraph',
        'TypeScript',
      ],
      partialSkills: ['React'],
      missingSkills: [],
      evidenceQuotes: [
        {
          requirement: 'Production document extraction & Vertex AI',
          quote:
            'Led design of a structured PDF/DOCX extraction service processing 18,000 documents weekly using Python and Vertex AI; reduced manual triage time by 62%.',
          strength: 'strong',
        },
        {
          requirement: 'Responsible AI & rubric evaluation',
          quote:
            'Built rubric-based semantic matching pipelines and bias auditing checklists for enterprise HR customers.',
          strength: 'strong',
        },
      ],
      strengths: [
        'Directly shipped PDF/DOCX extraction pipelines with measurable throughput.',
        'Hands-on Google Cloud ML certification and Vertex AI experience.',
        'Demonstrated awareness of bias auditing in recruitment tech.',
      ],
      gaps: [
        'Verify hands-on depth building frontend React review interfaces.',
      ],
      interviewQuestions: [
        {
          focus: 'Evaluation Rigor',
          question:
            'How did you measure structured extraction accuracy and catch silent hallucinations on messy resume layouts?',
          rationale: 'Validates Objective 5 testing & evaluation depth.',
        },
        {
          focus: 'Fairness Safeguards',
          question:
            'What concrete guardrails prevented your HR matching rubric from overweighting school prestige or keyword stuffing?',
          rationale: 'Confirms practical AI ethics implementation.',
        },
      ],
      biasAuditFlags: [
        {
          severity: 'info',
          category: 'Blind Evaluation',
          message: 'AI scoring ran on an anonymized profile (name, contact, and university stripped).',
        },
      ],
      agentTrace: [
        {
          step: 1,
          nodeName: 'Requirement Decomposition',
          purpose: 'Convert JD and rubric weights into structured criteria',
          durationMs: 420,
          status: 'completed',
          outputSummary: 'Mapped 6 core competencies and 3 experience benchmarks.',
        },
        {
          step: 2,
          nodeName: 'Evidence & Skills Matcher',
          purpose: 'Cross-reference anonymized profile with citations',
          durationMs: 780,
          status: 'completed',
          outputSummary: 'Matched 9 skills, 1 partial, 0 missing with 2 strong citations.',
        },
        {
          step: 3,
          nodeName: 'Rubric Scoring & Fairness Audit',
          purpose: 'Compute deterministic weighted rubric score',
          durationMs: 4,
          status: 'completed',
          outputSummary: 'Weighted score 93/100 (Strong Match) using 45/25/15/15 split.',
        },
        {
          step: 4,
          nodeName: 'Explainable Synthesis',
          purpose: 'Generate summary and interview prompts',
          durationMs: 610,
          status: 'completed',
          outputSummary: 'Generated executive brief, 3 strengths, 1 gap, and 2 questions.',
        },
      ],
      reviewStatus: 'shortlisted',
      reviewerNotes: 'Sample benchmark profile — strong candidate to move forward to panel screen.',
    },
    {
      id: `scr_arjun_aiml_${suffix}`,
      ownerId: uid,
      jobId: job1Id,
      jobTitle: 'Applied AI Engineer',
      candidateId: cand2Id,
      candidateName: 'Arjun Deshmukh',
      candidateHeadline: 'Backend & Cloud Platform Engineer',
      overallScore: 67,
      skillsScore: 62,
      experienceScore: 68,
      educationScore: 80,
      alignmentScore: 65,
      recommendationBand: 'Consider',
      executiveSummary:
        'Solid Python and Google Cloud Run fundamentals with OCR document ingestion exposure. Limited documented production experience with LLM prompt engineering and agent evaluation frameworks.',
      matchedSkills: ['Python', 'REST APIs', 'Google Cloud Platform', 'NLP'],
      partialSkills: ['LLMs'],
      missingSkills: ['Prompt Engineering', 'Vertex AI', 'LangGraph'],
      evidenceQuotes: [
        {
          requirement: 'Google Cloud Python backend services',
          quote:
            'Maintained Python FastAPI ingestion microservices on Google Cloud Run handling 40k daily webhook events.',
          strength: 'strong',
        },
        {
          requirement: 'LLM orchestration & evaluation',
          quote: 'Implemented PDF invoice OCR ingestion and basic keyword extraction utilities.',
          strength: 'partial',
        },
      ],
      strengths: [
        'Production reliability running high-throughput Python APIs on Cloud Run.',
        'Meets the 3-year tenure bar and holds Associate Cloud Engineer certification.',
      ],
      gaps: [
        'No documented production LLM prompt engineering or structured output tuning.',
        'Missing evaluation harness or LangGraph orchestration experience.',
      ],
      interviewQuestions: [
        {
          focus: 'LLM Transition',
          question:
            'How would you evolve your PDF OCR keyword service into a structured, schema-validated extraction pipeline?',
          rationale: 'Tests architectural readiness for AI pipeline work.',
        },
      ],
      biasAuditFlags: [
        {
          severity: 'info',
          category: 'Blind Evaluation',
          message: 'AI scoring ran on an anonymized profile (name, contact, and university stripped).',
        },
        {
          severity: 'caution',
          category: 'Keyword Variation Risk',
          message:
            'Candidate meets tenure bar but lacks exact keyword matches for some requirements. Confirm transferable experience.',
        },
      ],
      agentTrace: [
        {
          step: 1,
          nodeName: 'Requirement Decomposition',
          purpose: 'Convert JD and rubric weights into structured criteria',
          durationMs: 390,
          status: 'completed',
          outputSummary: 'Mapped 6 core competencies and 3 experience benchmarks.',
        },
        {
          step: 2,
          nodeName: 'Evidence & Skills Matcher',
          purpose: 'Cross-reference anonymized profile with citations',
          durationMs: 740,
          status: 'completed',
          outputSummary: 'Matched 4 skills, 1 partial, 3 missing.',
        },
        {
          step: 3,
          nodeName: 'Rubric Scoring & Fairness Audit',
          purpose: 'Compute deterministic weighted rubric score',
          durationMs: 3,
          status: 'completed',
          outputSummary: 'Weighted score 67/100 (Consider) using 45/25/15/15 split.',
        },
        {
          step: 4,
          nodeName: 'Explainable Synthesis',
          purpose: 'Generate summary and interview prompts',
          durationMs: 580,
          status: 'completed',
          outputSummary: 'Generated executive brief and transferable-skills audit note.',
        },
      ],
      reviewStatus: 'pending',
      reviewerNotes: '',
    },
    {
      id: `scr_david_aiml_${suffix}`,
      ownerId: uid,
      jobId: job1Id,
      jobTitle: 'Applied AI Engineer',
      candidateId: cand4Id,
      candidateName: 'David Okafor',
      candidateHeadline: 'Data Analyst & Business Intelligence Specialist',
      overallScore: 41,
      skillsScore: 30,
      experienceScore: 40,
      educationScore: 70,
      alignmentScore: 45,
      recommendationBand: 'Low Fit',
      executiveSummary:
        'Strong foundational quantitative and Python reporting skills, though primary background centers on business intelligence rather than production NLP, LLM pipelines, or cloud API engineering.',
      matchedSkills: ['Python'],
      partialSkills: ['NLP'],
      missingSkills: ['LLMs', 'Prompt Engineering', 'Google Cloud Platform', 'REST APIs'],
      evidenceQuotes: [
        {
          requirement: 'Python automation',
          quote: 'Automated weekly sales cohort reporting in Python and SQL.',
          strength: 'partial',
        },
      ],
      strengths: [
        'Solid analytical foundation and Python scripting discipline.',
        'Quantitative undergraduate training.',
      ],
      gaps: [
        'Below the 3-year experience threshold for this role.',
        'No documented cloud deployment, REST API, or LLM engineering projects.',
      ],
      interviewQuestions: [
        {
          focus: 'Role Alignment',
          question:
            'Would you be interested in an entry-level data analytics role or have you built personal NLP projects outside BI reporting?',
          rationale: 'Checks for undocumented portfolio work before dispositioning.',
        },
      ],
      biasAuditFlags: [
        {
          severity: 'info',
          category: 'Blind Evaluation',
          message: 'AI scoring ran on an anonymized profile (name, contact, and university stripped).',
        },
        {
          severity: 'caution',
          category: 'Sparse Source Data',
          message:
            'Limited resume excerpt detected. Confirm portfolio or GitHub work manually if considering for adjacent analyst roles.',
        },
      ],
      agentTrace: [
        {
          step: 1,
          nodeName: 'Requirement Decomposition',
          purpose: 'Convert JD and rubric weights into structured criteria',
          durationMs: 360,
          status: 'completed',
          outputSummary: 'Mapped 6 core competencies.',
        },
        {
          step: 2,
          nodeName: 'Evidence & Skills Matcher',
          purpose: 'Cross-reference anonymized profile with citations',
          durationMs: 690,
          status: 'completed',
          outputSummary: 'Matched 1 skill, 1 partial, 4 missing.',
        },
        {
          step: 3,
          nodeName: 'Rubric Scoring & Fairness Audit',
          purpose: 'Compute deterministic weighted rubric score',
          durationMs: 3,
          status: 'completed',
          outputSummary: 'Weighted score 41/100 (Low Fit).',
        },
        {
          step: 4,
          nodeName: 'Explainable Synthesis',
          purpose: 'Generate summary and interview prompts',
          durationMs: 530,
          status: 'completed',
          outputSummary: 'Recommended checking adjacent analytics fit before rejecting.',
        },
      ],
      reviewStatus: 'hold',
      reviewerNotes: 'Hold for upcoming Data Analyst opening.',
    },
  ];

  return { jobs, candidates, screenings };
}
