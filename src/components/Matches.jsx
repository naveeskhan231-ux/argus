import { useState } from "react";
import { BLOCKS, VENUES, btn, alt, field, panel, status, gatesAt, regCloses, sold, entered, when, label } from "../ui";
import { Pill, Bar } from "./Bits";

const blank = { home: "", away: "", venue: VENUES[0], start: "", A: 100, B: 100, C: 100, gatesMin: 90, regMin: 60 };

export default function Matches({ now, matches, setMatches, tickets, log }) {
  const [f, setF] = useState(blank);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  function create() {
    const start = new Date(f.start).getTime();
    const cap = Object.fromEntries(BLOCKS.map((b) => [b, Number(f[b])]));
    if (!f.home.trim() || !f.away.trim()) return setError("Enter both teams.");
    if (f.home.trim().toLowerCase() === f.away.trim().toLowerCase()) return setError("A team cannot play itself.");
    if (!start || start < now + 2 * 3600000) return setError("Kick-off must be at least 2 hours from now.");
    if (BLOCKS.some((b) => !Number.isInteger(cap[b]) || cap[b] < 1 || cap[b] > 5000)) return setError("Block capacity must be a whole number from 1 to 5000.");
    if (Number(f.regMin) >= Number(f.gatesMin) + 600) return setError("Registration must close before kick-off.");
    const clash = matches.find((m) => !m.cancelled && m.venue === f.venue && Math.abs(m.start - start) < 4 * 3600000);
    if (clash) return setError(f.venue + " is booked for " + label(clash) + " at " + when(clash.start) + ". Keep 4 hours between matches.");
    const m = { id: "M" + (matches.length + 1), home: f.home.trim(), away: f.away.trim(), venue: f.venue, start, cap, gatesMin: Number(f.gatesMin), regMin: Number(f.regMin) };
    setMatches([...matches, m]);
    log("Match scheduled: " + label(m));
    setF(blank);
    setError("");
  }
  function cancel(m) {
    setMatches(matches.map((x) => (x.id === m.id ? { ...x, cancelled: true } : x)));
    log("Match cancelled: " + label(m) + ", " + sold(tickets, m) + " tickets void");
    setConfirm(null);
  }
  return (
    <div className="space-y-4">
      <div className={panel}>
        <h2 className="text-lg font-bold">Schedule a match</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>Home team<input className={field} value={f.home} onChange={set("home")} /></label>
          <label>Away team<input className={field} value={f.away} onChange={set("away")} /></label>
          <label>Venue<select className={field} value={f.venue} onChange={set("venue")}>{VENUES.map((v) => <option key={v}>{v}</option>)}</select></label>
          <label>Kick-off<input type="datetime-local" className={field} value={f.start} onChange={set("start")} /></label>
          {BLOCKS.map((b) => <label key={b}>Block {b} seats<input type="number" className={field} value={f[b]} onChange={set(b)} /></label>)}
          <label>Gates open (minutes before)<input type="number" className={field} value={f.gatesMin} onChange={set("gatesMin")} /></label>
          <label>Registration closes (minutes before)<input type="number" className={field} value={f.regMin} onChange={set("regMin")} /></label>
        </div>
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button className={btn} onClick={create}>Schedule match</button>
      </div>
      {[...matches].sort((a, b) => a.start - b.start).map((m) => {
        const s = status(m, now);
        return (
          <div key={m.id} className={panel}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold">{label(m)}</h3><Pill text={s} />
            </div>
            <p className="text-sm text-slate-600">{when(m.start)}, {m.venue}. Gates open {when(gatesAt(m))}. Registration closes {when(regCloses(m))}.</p>
            {BLOCKS.map((b) => <Bar key={b} label={"Block " + b + " sold"} value={sold(tickets, m, b)} max={m.cap[b]} />)}
            <p className="text-sm">{entered(tickets, m)} of {sold(tickets, m)} ticket holders entered.</p>
            {!["Finished", "Cancelled"].includes(s) && (confirm === m.id
              ? <div className="flex gap-2"><button className={btn} onClick={() => cancel(m)}>Yes, cancel this match</button><button className={alt} onClick={() => setConfirm(null)}>Keep match</button></div>
              : <button className={alt} onClick={() => setConfirm(m.id)}>Cancel match</button>)}
          </div>
        );
      })}
    </div>
  );
}
