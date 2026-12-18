import { useState } from "react";
import { BLOCKS, alt, field, panel, status, openNow, sold, entered, label } from "../ui";
import { Pill, Bar } from "./Bits";

export default function Dashboard({ now, matches, tickets, setTickets, incidents, audit, log }) {
  const list = matches.filter((x) => !x.cancelled);
  const [mid, setMid] = useState("");
  const m = list.find((x) => x.id === mid) || openNow(list, now)[0] || list[0];
  function purge() {
    const keep = incidents.filter((i) => i.status !== "Dismissed").flatMap((i) => i.candidates.map((c) => c.id));
    setTickets(tickets.map((t) => (["Finished", "Cancelled"].includes(status(matches.find((x) => x.id === t.matchId), now)) && !keep.includes(t.id) ? { ...t, photo: null } : t)));
    log("Face photos deleted for finished matches, open incidents kept");
  }
  if (!m) return <div className={panel}>No matches scheduled.</div>;
  const total = BLOCKS.reduce((a, b) => a + m.cap[b], 0), s = sold(tickets, m), e = entered(tickets, m);
  const inc = incidents.filter((i) => i.matchId === m.id);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <select className={field + " max-w-sm"} value={m.id} onChange={(x) => setMid(x.target.value)}>{list.map((x) => <option key={x.id} value={x.id}>{label(x)}</option>)}</select>
        <Pill text={status(m, now)} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[["Sold", s + " / " + total], ["Entered", e], ["Not yet entered", s - e], ["Incidents", inc.length]].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">{k}</p><p className="text-2xl font-bold">{v}</p></div>
        ))}
      </div>
      <div className={panel}>
        <h3 className="font-bold">Blocks</h3>
        {BLOCKS.map((b) => <div key={b} className="space-y-1"><Bar label={"Block " + b + " sold"} value={sold(tickets, m, b)} max={m.cap[b]} /><Bar label={"Block " + b + " entered"} value={entered(tickets, m, b)} max={Math.max(sold(tickets, m, b), 1)} color="bg-amber-500" /></div>)}
      </div>
      <div className={panel}>
        <button className={alt} onClick={purge}>Delete face photos for finished matches</button>
        <h3 className="font-bold">Audit log</h3>
        {audit.length ? audit.map((a, n) => <p key={n} className="text-sm">{a}</p>) : <p>No actions yet.</p>}
      </div>
    </div>
  );
}
