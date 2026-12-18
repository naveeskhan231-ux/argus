import { useState } from "react";
import { BLOCKS, alt, panel, openNow, entered, label, when } from "../ui";
import { Pill } from "./Bits";

export default function Control({ now, matches, tickets, incidents, setIncidents, log }) {
  const open = openNow(matches, now);
  const [mid, setMid] = useState("");
  const m = open.find((x) => x.id === mid) || open[0];
  if (!m) return <div className={panel}><h2 className="text-xl font-bold">No match in progress</h2><p>Cameras are monitored from when gates open until the match ends.</p></div>;
  function raise(block) {
    const candidates = tickets.filter((t) => t.matchId === m.id && t.block === block && t.used).map((t, i) => ({ id: t.id, name: t.name, score: Math.max(0.3, 0.62 - i * 0.09).toFixed(2) }));
    const id = "INC-" + (incidents.length + 1);
    setIncidents([...incidents, { id, matchId: m.id, match: label(m), block, time: new Date().toLocaleString(), status: "Pending", candidates }]);
    log(id + " alert, " + label(m) + ", camera " + block);
  }
  const mine = incidents.filter((i) => i.matchId === m.id);
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <select className="rounded-lg border border-slate-300 px-3 py-2" value={m.id} onChange={(e) => setMid(e.target.value)}>{open.map((x) => <option key={x.id} value={x.id}>{label(x)}</option>)}</select>
        <Pill text="Live" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {BLOCKS.map((b) => (
          <div key={b} className={panel}>
            <div className="flex h-28 items-center justify-center rounded-lg bg-slate-900 text-slate-400">Camera {b} stream</div>
            <p>{entered(tickets, m, b)} of {m.cap[b]} seats entered</p>
            <button className={alt} onClick={() => raise(b)}>Simulate fight alert</button>
          </div>
        ))}
      </div>
      {mine.map((i) => <p key={i.id} role="status" className="rounded-lg bg-amber-100 p-3">{i.id}, block {i.block}, {i.time}: {i.status}</p>)}
    </div>
  );
}
