// 저장소: 지난 밸런스게임에서 쓰던 Firebase를 방만 따로 해서 같이 씀. ?demo 를 붙이면 이 브라우저 안에서만 돌아감
const q = new URLSearchParams(location.search);
export const ROOM = (q.get("room") || "xmas2026").replace(/[^\w-]/g, "");
export const DEMO = q.has("demo");
const BASE = `rooms/${ROOM}/pub`;
let api;
if (DEMO) {
  const K = "gift-demo-" + ROOM, ch = new BroadcastChannel(K), subs = [];
  const read = () => JSON.parse(localStorage.getItem(K) || "{}");
  const fire = () => subs.forEach(f => f(read()));
  ch.onmessage = () => { fire(); setTimeout(fire, 500); };
  api = {
    watch(f) { subs.push(f); setTimeout(() => f(read())); },
    online(f) { f(true); },
    async update(o) {
      const d = read();
      for (const [p, v] of Object.entries(o)) {
        const ks = p.split("/"); let t = d;
        ks.slice(0, -1).forEach(k => t = t[k] ??= {});
        if (v === null) delete t[ks.at(-1)]; else t[ks.at(-1)] = JSON.parse(JSON.stringify(v));
      }
      localStorage.setItem(K, JSON.stringify(d)); ch.postMessage(1); fire();
    }
  };
} else {
  const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
  const { getDatabase, ref, onValue, update } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js");
  const db = getDatabase(initializeApp({
    databaseURL: "https://bk21-balance-game-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "bk21-balance-game"
  }));
  api = {
    watch(f) { onValue(ref(db, BASE), s => f(s.val() || {})); },
    online(f) { onValue(ref(db, ".info/connected"), s => f(!!s.val())); },
    update(o) {
      return Promise.race([
        update(ref(db, BASE), o),
        new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 9000))
      ]);
    }
  };
}
export const { watch, online, update } = api;
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const list = o => Object.entries(o || {}).map(([id, v]) => ({ id, ...v })).sort((a, b) => (a.at || 0) - (b.at || 0));
