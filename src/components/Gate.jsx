import { useState } from "react";
import { THRESHOLD, btn, alt, field, panel, status, openNow, entered, sold, when, label, gatesAt } from "../ui";
import Camera from "./Camera";
import { Pill } from "./Bits";

export default function Gate({ now, matches, tickets, setTickets, log }) {
  const open = openNow(matches, now);
  const [mid, setMid] = useState("");
  const [code, setCode] = useState("T-1002");
  const [photo, setPhoto] = useState(null);
  const [score, setScore] = useState(0.7);
  const [result, setResult] = useState(null);
  const [reason, setReason] = useState("");
  const m = open.find((x) => x.id === mid) || open[0];
  const reset = () => { setResult(null); setPhoto(null); setReason(""); };
  if (!m) {
    const next = matches.filter((x) => status(x, now) === "Upcoming").sort((a, b) => a.start - b.start)[0];
    return <div className={panel}><h2 className="text-xl font-bold">Gates are closed</h2><p>{next ? label(next) + ": gates open " + when(gatesAt(next)) + "." : "No upcoming matches."}</p></div>;
  }
  function enter(t, why) {
    setTickets(tickets.map((x) => (x.id === t.id ? { ...x, used: true } : x)));
    setResult({ ok: true, text: why });
    log(t.id + ": " + why);
  }
  function verify() {
    const t = tickets.find((x) => x.id === code.trim());
    if (!openNow(matches, Date.now()).some((x) => x.id === m.id)) return setResult({ ok: false, text: "Gates for this match are closed" });
    if (!t) return setResult({ ok: false, text: "Unknown or forged ticket" });
    if (t.matchId !== m.id) return setResult({ ok: false, text: "Ticket is for " + label(matches.find((x) => x.id === t.matchId)) });
    if (t.used) return setResult({ ok: false, text: "Ticket already used" });
    if (score >= THRESHOLD) return enter(t, "Entry allowed to block " + t.block + ", score " + score);
    setResult({ ok: false, text: "Face does not match, score " + score, override: t });
    log(t.id + ": face mismatch, ticket not used");
  }
  if (result)
    return (
      <div className={"space-y-4 rounded-xl p-8 text-white " + (result.ok ? "bg-emerald-600" : "bg-red-600")}>
        <p className="text-5xl font-black">{result.ok ? "Allowed" : "Denied"}</p>
        <p className="text-xl">{result.text}</p>
        {result.override && (
          <div className="space-y-2">
            <label className="block">Check the CNIC, then give a reason to override<input className={field + " text-slate-900"} value={reason} onChange={(e) => setReason(e.target.value)} /></label>
            <button className={alt} disabled={!reason.trim()} onClick={() => enter(result.override, "Override: " + reason)}>Allow with this reason</button>
          </div>
        )}
        <button className={alt} onClick={reset}>Next visitor</button>
      </div>
    );
  return (
    <div className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <select className="rounded-lg border border-slate-300 px-3 py-2" value={m.id} onChange={(e) => setMid(e.target.value)}>{open.map((x) => <option key={x.id} value={x.id}>{label(x)}</option>)}</select>
        <Pill text={status(m, now)} />
      </div>
      <p className="text-sm">{entered(tickets, m)} of {sold(tickets, m)} ticket holders have entered.</p>
      <label className="block">Ticket code (demo: replaces QR scanner)<input className={field} value={code} onChange={(e) => setCode(e.target.value)} /></label>
      <Camera photo={photo} onShot={setPhoto} />
      <label className="block">Simulated face score: {score}<input type="range" min="0" max="1" step="0.05" className="w-full" value={score} onChange={(e) => setScore(Number(e.target.value))} /></label>
      <button className={btn} disabled={!photo} onClick={verify}>Check entry</button>
    </div>
  );
}
