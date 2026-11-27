import { BONES, type BoneEntry, type BoneRegion } from '../data/bones';

export type QuizMode = 'explore' | 'click' | 'mcq' | 'type';

export interface BoneProgress {
  streak: number;
  attempts: number;
  correct: number;
  nextReview: number;
}

export type ProgressMap = Record<string, BoneProgress>;

const STORAGE_KEY = 'osteolab_srs_v1';

export function loadProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ProgressMap) : {};
  } catch {
    return {};
  }
}

export function saveProgress(map: ProgressMap): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function recordAnswer(
  map: ProgressMap,
  boneId: string,
  isCorrect: boolean
): ProgressMap {
  const prev = map[boneId] ?? { streak: 0, attempts: 0, correct: 0, nextReview: 0 };
  const nextStreak = isCorrect ? prev.streak + 1 : 0;
  // Simple SRS intervals: 1 min -> 10 min -> 1 hr -> 1 day -> 3 days
  const intervalsMs = [60_000, 600_000, 3_600_000, 86_400_000, 259_200_000];
  const delay = isCorrect
    ? intervalsMs[Math.min(nextStreak - 1, intervalsMs.length - 1)]
    : 15_000;

  const updated: ProgressMap = {
    ...map,
    [boneId]: {
      streak: nextStreak,
      attempts: prev.attempts + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
      nextReview: Date.now() + delay,
    },
  };
  saveProgress(updated);
  return updated;
}

export function pickNextBone(
  region: BoneRegion | 'all',
  progress: ProgressMap,
  excludeId?: string
): BoneEntry {
  const pool =
    region === 'all' ? BONES : BONES.filter((b) => b.region === region);
  const candidates =
    pool.length > 1 && excludeId ? pool.filter((b) => b.id !== excludeId) : pool;

  const now = Date.now();
  const due = candidates.filter((b) => {
    const p = progress[b.id];
    return !p || p.nextReview <= now;
  });

  const source = due.length > 0 ? due : candidates;
  return source[Math.floor(Math.random() * source.length)];
}

export function buildMcqOptions(target: BoneEntry, count = 4): BoneEntry[] {
  const sameRegion = BONES.filter(
    (b) => b.id !== target.id && b.region === target.region
  );
  const others = BONES.filter(
    (b) => b.id !== target.id && b.region !== target.region
  );

  const shuffledSame = [...sameRegion].sort(() => Math.random() - 0.5);
  const shuffledOthers = [...others].sort(() => Math.random() - 0.5);
  const distractors = [...shuffledSame, ...shuffledOthers].slice(0, count - 1);

  return [target, ...distractors].sort(() => Math.random() - 0.5);
}

function normalize(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/\([^)]*\)/g, '')
    .replace(/[^a-zåäö0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

export type MatchResult = 'exact' | 'close' | 'wrong';

export function checkTypedAnswer(input: string, bone: BoneEntry): MatchResult {
  const normInput = normalize(input);
  if (!normInput) return 'wrong';

  const targets = [bone.latin, ...bone.aliases].map(normalize).filter(Boolean);
  for (const t of targets) {
    if (normInput === t) return 'exact';
  }
  for (const t of targets) {
    const dist = levenshtein(normInput, t);
    if (t.length >= 5 && dist <= 2) return 'close';
    if (t.length < 5 && dist === 1) return 'close';
  }
  return 'wrong';
}
