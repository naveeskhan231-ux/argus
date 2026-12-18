// Shared constants, match rules and Tailwind class strings
export const BLOCKS = ["A", "B", "C"];
export const THRESHOLD = 0.45; // demo value: tune on a separate volunteer set
export const VENUES = ["Main Ground", "Practice Ground"];
export const ROLES = {
  Fan: ["Register"],
  "Gate staff": ["Gate"],
  Security: ["Control room"],
  Administrator: ["Matches", "Dashboard", "Incidents", "Control room"],
};
const MIN = 60000, DUR = 150 * MIN;
export const gatesAt = (m) => m.start - m.gatesMin * MIN;
export const regCloses = (m) => m.start - m.regMin * MIN;
export function status(m, now) {
  if (m.cancelled) return "Cancelled";
  if (now >= m.start + DUR) return "Finished";
  if (now >= m.start) return "Live";
  if (now >= gatesAt(m)) return "Gates open";
  return "Upcoming";
}
export const regOpen = (m, now) => !m.cancelled && now < regCloses(m);
export const sold = (ts, m, b) => ts.filter((t) => t.matchId === m.id && (!b || t.block === b)).length;
export const left = (ts, m, b) => m.cap[b] - sold(ts, m, b);
export const entered = (ts, m, b) => ts.filter((t) => t.matchId === m.id && t.used && (!b || t.block === b)).length;
export const openNow = (ms, now) => ms.filter((m) => ["Gates open", "Live"].includes(status(m, now)));
export const when = (x) => new Date(x).toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const label = (m) => m.home + " vs " + m.away;

// Demo data is relative to the moment the page loads, so every state is always visible.
export function seed() {
  const n = Date.now(), H = 60 * MIN;
  const mk = (id, home, away, venue, off, cap) => ({ id, home, away, venue, start: n + off, cap, gatesMin: 90, regMin: 60 });
  const tk = (id, matchId, name, cnic, block, used) => ({ id, matchId, name, cnic, block, used });
  return {
    matches: [
      mk("M1", "IIUI Lions", "Margalla FC", "Main Ground", 72 * H, { A: 120, B: 100, C: 80 }),
      mk("M2", "Islamabad United", "Rawal Rovers", "Main Ground", 2 * H, { A: 2, B: 30, C: 30 }),
      mk("M3", "Capital City", "Taxila Town", "Practice Ground", -30 * MIN, { A: 30, B: 30, C: 30 }),
      mk("M0", "Faisal Stars", "Kashmir XI", "Main Ground", -24 * H, { A: 30, B: 30, C: 30 }),
    ],
    tickets: [
      tk("T-1001", "M2", "Demo Fan One", "1111111111111", "A", true),
      tk("T-1002", "M2", "Demo Fan Two", "2222222222222", "A", false),
      tk("T-1003", "M2", "Demo Fan Three", "3333333333333", "B", false),
      tk("T-1004", "M3", "Demo Fan Four", "4444444444444", "A", true),
    ],
  };
}

export const btn = "rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-500 disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-amber-400";
export const alt = "rounded-lg border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-400";
export const field = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900";
export const panel = "space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm";
