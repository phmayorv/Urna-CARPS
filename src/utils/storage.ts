import type { Candidate } from '../types';

const CANDIDATES_KEY = 'urna_carps_candidates';

export function getCandidates(): Candidate[] {
  try {
    const data = localStorage.getItem(CANDIDATES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveCandidates(candidates: Candidate[]): void {
  localStorage.setItem(CANDIDATES_KEY, JSON.stringify(candidates));
}

export function addCandidate(candidate: Candidate): void {
  const candidates = getCandidates();
  candidates.push(candidate);
  saveCandidates(candidates);
}

export function updateCandidate(updated: Candidate): void {
  const candidates = getCandidates().map((c) =>
    c.id === updated.id ? updated : c
  );
  saveCandidates(candidates);
}

export function deleteCandidate(id: string): void {
  const candidates = getCandidates().filter((c) => c.id !== id);
  saveCandidates(candidates);
}

export function registerVote(candidateNumber: string): boolean {
  const candidates = getCandidates();
  const index = candidates.findIndex((c) => c.number === candidateNumber);
  if (index === -1) return false;
  candidates[index].votes += 1;
  saveCandidates(candidates);
  return true;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// --- Votos em branco e nulos ---
const BLANK_VOTES_KEY = 'urna_carps_blank_votes';
const NULL_VOTES_KEY  = 'urna_carps_null_votes';

export function getBlankVotes(): number {
  return parseInt(localStorage.getItem(BLANK_VOTES_KEY) ?? '0', 10);
}

export function addBlankVote(): void {
  localStorage.setItem(BLANK_VOTES_KEY, String(getBlankVotes() + 1));
}

export function getNullVotes(): number {
  return parseInt(localStorage.getItem(NULL_VOTES_KEY) ?? '0', 10);
}

export function addNullVote(): void {
  localStorage.setItem(NULL_VOTES_KEY, String(getNullVotes() + 1));
}

export function resetAllVotes(): void {
  const candidates = getCandidates().map((c) => ({ ...c, votes: 0 }));
  saveCandidates(candidates);
  localStorage.setItem(BLANK_VOTES_KEY, '0');
  localStorage.setItem(NULL_VOTES_KEY, '0');
}
