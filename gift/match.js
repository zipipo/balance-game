// 선물 배정. 모두가 정확히 하나씩 받고, 자기 선물은 안 받음.
// 「좋아한 특징이 하나라도 맞는 사람 수」를 먼저 최대로, 그다음 맞는 개수를 최대로.
export function match(people, clues, picks) {
  const n = people.length, owner = Object.fromEntries(clues.map(c => [c.id, c.o]));
  const hits = people.map(r => people.map(g => (picks[r.id] || []).filter(c => owner[c] === g.id).length));
  const W = [0, 100, 108, 114];
  const cost = hits.map((row, r) => row.map((h, g) => r === g ? 1e6 : -(W[Math.min(h, 3)] + Math.random())));
  // Hungarian algorithm
  const u = Array(n + 1).fill(0), v = Array(n + 1).fill(0), p = Array(n + 1).fill(0), way = Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i; let j0 = 0;
    const min = Array(n + 1).fill(Infinity), used = Array(n + 1).fill(false);
    do {
      used[j0] = true; const i0 = p[j0]; let d = Infinity, j1 = 0;
      for (let j = 1; j <= n; j++) if (!used[j]) {
        const c = cost[i0 - 1][j - 1] - u[i0] - v[j];
        if (c < min[j]) { min[j] = c; way[j] = j0; }
        if (min[j] < d) { d = min[j]; j1 = j; }
      }
      for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += d; v[j] -= d; } else min[j] -= d;
      j0 = j1;
    } while (p[j0]);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const out = [];
  for (let j = 1; j <= n; j++) out.push({ g: people[j - 1].id, r: people[p[j] - 1].id, h: hits[p[j] - 1][j - 1] });
  // 발표 순서는 랜덤, 산타 찬스(맞은 특징 0개)는 맨 뒤
  return shuffle(out).sort((a, b) => (a.h === 0) - (b.h === 0));
}
export function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
