import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  AuditLog,
  Candidate,
  EvaluationRun,
  Job,
  ReviewStatus,
  Screening,
} from './types';
import {
  clampStr,
  generateSafeId,
  LIMITS,
  sanitizeCandidatePayload,
  sanitizeEvaluationPayload,
  sanitizeJobPayload,
  sanitizeScreeningPayload,
} from './validation';
import { buildSampleDataset } from './sampleData';

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: clampStr(user.displayName || 'Recruiter', LIMITS.displayNameMax),
        email: clampStr(user.email || '', LIMITS.emailMax),
        photoUrl: clampStr(user.photoURL || '', 500),
        role: 'recruiter',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: clampStr(user.displayName || 'Recruiter', LIMITS.displayNameMax),
        email: clampStr(user.email || '', LIMITS.emailMax),
        photoUrl: clampStr(user.photoURL || '', 500),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllWorkspaceData(uid: string): Promise<{
  jobs: Job[];
  candidates: Candidate[];
  screenings: Screening[];
  auditLogs: AuditLog[];
  evaluations: EvaluationRun[];
}> {
  const [jobsSnap, candidatesSnap, screeningsSnap, logsSnap, evalsSnap] = await Promise.all([
    getDocs(query(collection(db, 'jobs'), where('ownerId', '==', uid), limit(50))).catch((e) =>
      handleFirestoreError(e, OperationType.LIST, 'jobs')
    ),
    getDocs(query(collection(db, 'candidates'), where('ownerId', '==', uid), limit(100))).catch(
      (e) => handleFirestoreError(e, OperationType.LIST, 'candidates')
    ),
    getDocs(query(collection(db, 'screenings'), where('ownerId', '==', uid), limit(150))).catch(
      (e) => handleFirestoreError(e, OperationType.LIST, 'screenings')
    ),
    getDocs(query(collection(db, 'auditLogs'), where('ownerId', '==', uid), limit(100))).catch(
      (e) => handleFirestoreError(e, OperationType.LIST, 'auditLogs')
    ),
    getDocs(query(collection(db, 'evaluations'), where('ownerId', '==', uid), limit(25))).catch(
      (e) => handleFirestoreError(e, OperationType.LIST, 'evaluations')
    ),
  ]);

  const sortByCreatedDesc = <T extends { createdAt?: unknown }>(items: T[]): T[] => {
    return items.sort((a, b) => {
      const ta = toMillis(a.createdAt);
      const tb = toMillis(b.createdAt);
      return tb - ta;
    });
  };

  return {
    jobs: sortByCreatedDesc(jobsSnap.docs.map((d) => d.data() as Job)),
    candidates: sortByCreatedDesc(candidatesSnap.docs.map((d) => d.data() as Candidate)),
    screenings: sortByCreatedDesc(screeningsSnap.docs.map((d) => d.data() as Screening)),
    auditLogs: sortByCreatedDesc(logsSnap.docs.map((d) => d.data() as AuditLog)),
    evaluations: sortByCreatedDesc(evalsSnap.docs.map((d) => d.data() as EvaluationRun)),
  };
}

function toMillis(val: unknown): number {
  if (val && typeof val === 'object' && 'toMillis' in val) {
    const fn = (val as { toMillis: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  return 0;
}

export async function createJob(uid: string, raw: Partial<Job>): Promise<Job> {
  const id = generateSafeId('job');
  const payload = sanitizeJobPayload(raw, id, uid);
  const path = `jobs/${id}`;
  try {
    await setDoc(doc(db, 'jobs', id), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { ...payload, createdAt: new Date(), updatedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateJob(uid: string, jobId: string, raw: Partial<Job>): Promise<Job> {
  const payload = sanitizeJobPayload(raw, jobId, uid);
  const path = `jobs/${jobId}`;
  try {
    const {
      id: _id,
      ownerId: _ownerId,
      ...mutableFields
    } = payload;
    void _id;
    void _ownerId;
    await updateDoc(doc(db, 'jobs', jobId), {
      ...mutableFields,
      updatedAt: serverTimestamp(),
    });
    return { ...payload, updatedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteJob(jobId: string): Promise<void> {
  const path = `jobs/${jobId}`;
  try {
    await deleteDoc(doc(db, 'jobs', jobId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createCandidate(
  uid: string,
  raw: Partial<Candidate>
): Promise<Candidate> {
  const id = generateSafeId('cand');
  const payload = sanitizeCandidatePayload(raw, id, uid);
  const path = `candidates/${id}`;
  try {
    await setDoc(doc(db, 'candidates', id), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { ...payload, createdAt: new Date(), updatedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCandidate(candidateId: string): Promise<void> {
  const path = `candidates/${candidateId}`;
  try {
    await deleteDoc(doc(db, 'candidates', candidateId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveScreening(
  uid: string,
  raw: Partial<Screening>,
  existingId?: string
): Promise<Screening> {
  const id = existingId || generateSafeId('scr');
  const payload = sanitizeScreeningPayload(raw, id, uid);
  const path = `screenings/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'screenings', id), {
        jobTitle: payload.jobTitle,
        candidateName: payload.candidateName,
        candidateHeadline: payload.candidateHeadline,
        overallScore: payload.overallScore,
        skillsScore: payload.skillsScore,
        experienceScore: payload.experienceScore,
        educationScore: payload.educationScore,
        alignmentScore: payload.alignmentScore,
        recommendationBand: payload.recommendationBand,
        executiveSummary: payload.executiveSummary,
        matchedSkills: payload.matchedSkills,
        partialSkills: payload.partialSkills,
        missingSkills: payload.missingSkills,
        evidenceQuotes: payload.evidenceQuotes,
        strengths: payload.strengths,
        gaps: payload.gaps,
        interviewQuestions: payload.interviewQuestions,
        biasAuditFlags: payload.biasAuditFlags,
        agentTrace: payload.agentTrace,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'screenings', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return { ...payload, createdAt: new Date(), updatedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function updateScreeningDecision(params: {
  uid: string;
  reviewerEmail: string;
  screening: Screening;
  newStatus: ReviewStatus;
  reviewerNotes: string;
}): Promise<{ screening: Screening; log: AuditLog }> {
  const note = clampStr(params.reviewerNotes, LIMITS.reviewerNotesMax);
  const auditNote = clampStr(params.reviewerNotes || `Status updated to ${params.newStatus}.`, LIMITS.auditNoteMax);
  const logId = generateSafeId('log');
  const path = `screenings/${params.screening.id}`;

  const logPayload: Omit<AuditLog, 'createdAt'> = {
    id: logId,
    ownerId: params.uid,
    screeningId: params.screening.id,
    jobId: params.screening.jobId,
    candidateId: params.screening.candidateId,
    candidateName: clampStr(params.screening.candidateName, LIMITS.titleMax),
    previousStatus: params.screening.reviewStatus,
    newStatus: params.newStatus,
    note: auditNote,
    reviewerEmail: clampStr(params.reviewerEmail, LIMITS.emailMax),
  };

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'screenings', params.screening.id), {
      reviewStatus: params.newStatus,
      reviewerNotes: note,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'auditLogs', logId), {
      ...logPayload,
      createdAt: serverTimestamp(),
    });
    await batch.commit();

    return {
      screening: {
        ...params.screening,
        reviewStatus: params.newStatus,
        reviewerNotes: note,
        updatedAt: new Date(),
      },
      log: {
        ...logPayload,
        createdAt: new Date(),
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteScreening(screeningId: string): Promise<void> {
  const path = `screenings/${screeningId}`;
  try {
    await deleteDoc(doc(db, 'screenings', screeningId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveEvaluationRun(
  uid: string,
  raw: Partial<EvaluationRun>
): Promise<EvaluationRun> {
  const id = generateSafeId('eval');
  const payload = sanitizeEvaluationPayload(raw, id, uid);
  const path = `evaluations/${id}`;
  try {
    await setDoc(doc(db, 'evaluations', id), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { ...payload, createdAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function seedSampleDataset(uid: string): Promise<void> {
  const { jobs, candidates, screenings } = buildSampleDataset(uid);
  try {
    // Batch 1: parent records (jobs + candidates) so Firestore exists()/get() rules pass on screenings.
    const parentBatch = writeBatch(db);
    for (const j of jobs) {
      parentBatch.set(doc(db, 'jobs', j.id), {
        ...sanitizeJobPayload(j, j.id, uid),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const c of candidates) {
      parentBatch.set(doc(db, 'candidates', c.id), {
        ...sanitizeCandidatePayload(c, c.id, uid),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await parentBatch.commit();

    // Batch 2: child screening reports referencing committed jobs and candidates.
    const screeningBatch = writeBatch(db);
    for (const s of screenings) {
      screeningBatch.set(doc(db, 'screenings', s.id), {
        ...sanitizeScreeningPayload(s, s.id, uid),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await screeningBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'sample_dataset');
  }
}
