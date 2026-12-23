import React, { useState } from 'react';
import { CheckCircle2, Loader2, Play, XCircle } from 'lucide-react';
import type { EvaluationRun } from '../lib/types';
import { formatFirestoreDate } from '../lib/validation';

interface ArchitectureEvalViewProps {
  evaluations: EvaluationRun[];
  onSaveEvaluation: (run: Partial<EvaluationRun>) => Promise<EvaluationRun>;
}

const ARCH_NODES = [
  {
    step: '01',
    title: 'Document Ingestion & Parsing',
    endpoint: 'POST /api/resumes/parse',
    role: 'Curriculum Objective 2',
    description:
      'Accepts PDF, DOCX, TXT, or pasted text in memory (10 MB limit). Extracts clean text from DOCX via Mammoth, sends PDFs directly via Gemini multimodal document input, and validates JSON output strictly.',
    safeguards: 'Zero disk persistence, strict extension allowlist, bounded field lengths.',
  },
  {
    step: '02',
    title: 'Requirement Decomposition',
    endpoint: 'POST /api/jobs/analyze · Node 1',
    role: 'Curriculum Objectives 1 & 3',
    description:
      'Decomposes unstructured job descriptions into normalized must-have skills, nice-to-have skills, minimum tenure, and objective competency benchmarks prior to comparing any applicant.',
    safeguards: 'Neutralizes biased phrasing and persists configurable rubric weights summing to 100%.',
  },
  {
    step: '03',
    title: 'Evidence & Skills Matcher',
    endpoint: 'POST /api/screenings/run · Node 2',
    role: 'Curriculum Objective 3',
    description:
      'Cross-references job requirements against an anonymized candidate profile (name, contact info, and school prestige stripped) to extract matched, partial, and missing skills with verbatim citations.',
    safeguards: 'Blind scoring context prevents proxy leakage from identity or institution names.',
  },
  {
    step: '04',
    title: 'Weighted Scoring & Fairness Audit',
    endpoint: 'Server Deterministic Engine · Node 3',
    role: 'Curriculum Objectives 3 & 4',
    description:
      'Computes the final rubric score mathematically on the server from normalized job weights, maps recommendation bands, and appends automated fairness cautions for sparse or borderline profiles.',
    safeguards: 'Reproducible arithmetic scoring ensures identical inputs produce consistent totals.',
  },
  {
    step: '05',
    title: 'Human Review & Persistence',
    endpoint: 'Firestore Security Rules + Audit Trail',
    role: 'Curriculum Objectives 4 & 5',
    description:
      'Synthesizes explainable briefs and targeted interview questions for recruiters, persists private workspace records in Firestore, and records every human disposition in an append-only audit log.',
    safeguards: 'Verified owner-only access rules, strict schema checks, and immutable decision logs.',
  },
];

export function ArchitectureEvalView({
  evaluations,
  onSaveEvaluation,
}: ArchitectureEvalViewProps) {
  const [selectedNode, setSelectedNode] = useState(0);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');
  const [bannerFailed, setBannerFailed] = useState(false);

  const activeNode = ARCH_NODES[selectedNode];
  const latestRun = evaluations[0] || null;

  const handleRunEval = async () => {
    setRunning(true);
    setError('');
    try {
      const res = await fetch('/api/evaluations/run', {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Evaluation runner failed.');
      }
      await onSaveEvaluation(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to execute evaluation suite.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Architecture Visual Header */}
      <section className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center">
          <p className="text-xs font-medium text-[#1E40AF] mb-2">
            System blueprint &amp; quality verification
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#0F172A] leading-tight mb-3">
            Explainable recruitment pipeline architecture.
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            Inspect each stage from PDF/DOCX extraction through anonymized multi-step agent scoring,
            or run a live verification suite against the backend API, validation schemas, bias
            guards, and structured Gemini model output.
          </p>
        </div>
        <div className="lg:col-span-6 relative min-h-[200px] bg-[#E2E8F0]">
          {!bannerFailed ? (
            <img
              src="/src/assets/images/hirewise_pipeline_hero_1798017787345.jpg"
              alt="Layered frosted glass sheets representing structured resume extraction and multi-stage evaluation"
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE]" />
          )}
        </div>
      </section>

      {/* Interactive 5-Node Pipeline */}
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-6">
        <div>
          <h3 className="font-display text-base font-semibold text-[#0F172A]">
            Five-Stage Screening Architecture
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            Select a stage to inspect its data flow, endpoint boundary, and governance controls
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ARCH_NODES.map((node, idx) => {
            const active = selectedNode === idx;
            return (
              <button
                key={node.step}
                type="button"
                onClick={() => setSelectedNode(idx)}
                className={`text-left p-4 rounded-md border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1E40AF] bg-[#EFF6FF]'
                    : 'border-[#E4E7EC] bg-white hover:bg-[#F7F8FA]'
                }`}
              >
                <p className="font-mono text-xs text-[#1E40AF] mb-1.5">{node.step}</p>
                <p className="text-sm font-medium text-[#0F172A] leading-snug">{node.title}</p>
                <p className="text-xs text-[#64748B] mt-1">{node.role}</p>
              </button>
            );
          })}
        </div>

        <div className="pt-5 border-t border-[#E4E7EC] grid grid-cols-1 lg:grid-cols-3 gap-6 text-sm">
          <div className="lg:col-span-2 space-y-2">
            <p className="font-mono text-xs text-[#64748B]">{activeNode.endpoint}</p>
            <h4 className="font-display text-lg font-semibold text-[#0F172A]">
              {activeNode.step}. {activeNode.title}
            </h4>
            <p className="text-sm text-[#334155] leading-relaxed">{activeNode.description}</p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#0F172A]">Safeguards &amp; invariants</p>
            <p className="text-xs text-[#475569] leading-relaxed">{activeNode.safeguards}</p>
          </div>
        </div>
      </section>

      {/* Automated Evaluation & Testing Suite */}
      <section className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-semibold text-[#0F172A]">
              System Evaluation &amp; Reliability Suite
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Executes live checks across validation guards, DOCX parsing, rubric math, blind PII
              stripping, and live Gemini structured output
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunEval}
            disabled={running}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1E40AF] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-md cursor-pointer whitespace-nowrap"
          >
            {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'Running Suite...' : 'Run Evaluation Suite'}</span>
          </button>
        </div>

        {error && (
          <p className="px-6 py-3 text-sm text-[#B91C1C] border-b border-[#E4E7EC]" role="alert">
            {error}
          </p>
        )}

        {!latestRun ? (
          <div className="p-10 text-center text-sm text-[#64748B]">
            No evaluation runs recorded yet. Click Run Evaluation Suite to test live pipeline health
            and save the results.
          </div>
        ) : (
          <div>
            <div className="px-6 py-4 bg-[#F7F8FA] border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-medium text-[#0F172A]">{latestRun.runLabel}</span>
                <span className="font-mono tabular-nums text-[#15803D]">
                  {latestRun.passedChecks} passed
                </span>
                <span
                  className={`font-mono tabular-nums ${
                    latestRun.failedChecks > 0 ? 'text-[#B91C1C]' : 'text-[#64748B]'
                  }`}
                >
                  {latestRun.failedChecks} failed
                </span>
                <span className="font-mono tabular-nums text-[#64748B]">
                  Avg {latestRun.avgLatencyMs} ms
                </span>
              </div>
              <span className="text-[#64748B]">{formatFirestoreDate(latestRun.createdAt)}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E4E7EC] text-left text-xs text-[#64748B]">
                    <th className="py-3 px-6 font-medium">Check</th>
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium">Result</th>
                    <th className="py-3 px-4 font-medium text-right">Latency</th>
                    <th className="py-3 px-6 font-medium">Observed detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC]">
                  {latestRun.results.map((r, i) => (
                    <tr key={i}>
                      <td className="py-3.5 px-6 font-medium text-[#0F172A] whitespace-nowrap">
                        {r.checkName}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#64748B] whitespace-nowrap">
                        {r.category}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium capitalize ${
                            r.status === 'passed' ? 'text-[#15803D]' : 'text-[#B91C1C]'
                          }`}
                        >
                          {r.status === 'passed' ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" />
                          )}
                          {r.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-[#475569] whitespace-nowrap">
                        {r.latencyMs} ms
                      </td>
                      <td className="py-3.5 px-6 text-xs text-[#475569]">{r.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
