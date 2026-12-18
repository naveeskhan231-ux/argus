import { useState } from "react";
import { BLOCKS, btn, alt, field, panel, status, regOpen, regCloses, gatesAt, left, when, label } from "../ui";
import Camera from "./Camera";
import { Pill } from "./Bits";

export default function Register({ now, matches, tickets, setTickets, log }) {
  const [m, setM] = useState(null);
  const [f, setF] = useState({ name: "", email: "", cnic: "", block: "", consent: false });
  const [photo, setPhoto] = useState(null);
  const [live, setLive] = useState(false);
  const [error, setError] = useState("");
  const [issued, setIssued] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const soldOut = (x) => BLOCKS.every((b) => left(tickets, x, b) <= 0);
  const reason = (x) => (!regOpen(x, now) ? "Registration closed " + when(regCloses(x)) : soldOut(x) ? "Sold out" : "");
  function pick(x) { setM(x); setF({ ...f, block: BLOCKS.find((b) => left(tickets, x, b) > 0) }); setError(""); }
  function issue() {
    if (!f.name.trim() || !f.email.includes("@")) return setError("Enter your name and a valid email.");
    if (!/^\d{13}$/.test(f.cnic)) return setError("CNIC must be 13 digits, without dashes.");
    if (!regOpen(m, Date.now())) return setError("Registration for this match has just closed.");
    if (left(tickets, m, f.block) <= 0) return setError("Block " + f.block + " has just sold out. Choose another block.");
    if (tickets.some((t) => t.matchId === m.id && t.cnic === f.cnic)) return setError("This CNIC already has a ticket for this match.");
    const t = { id: "T-" + (1001 + tickets.length), matchId: m.id, name: f.name, cnic: f.cnic, block: f.block, photo, used: false };
    setTickets([...tickets, t]);
    setIssued(t);
    log("Ticket issued: " + t.id + " for " + label(m));
  }
  if (issued)
    return (
      <div className={panel}>
        <h2 className="text-2xl font-bold">Ticket {issued.id}</h2>
        <p>{issued.name}, {label(m)}, block {issued.block}. {m.venue}, {when(m.start)}.</p>
        <p className="rounded-lg border-2 border-dashed border-slate-300 p-8 text-center">The server adds the HMAC-protected QR code and PDF here.</p>
        <p className="text-sm">Gates open {when(gatesAt(m))}. Bring your CNIC. Only the registered person can enter.</p>
      </div>
    );
  if (!m)
    return (
      <div className="space-y-3">
        {matches.filter((x) => !["Finished", "Cancelled"].includes(status(x, now))).sort((a, b) => a.start - b.start).map((x) => (
          <div key={x.id} className={panel}>
            <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-bold">{label(x)}</h3><Pill text={soldOut(x) ? "Sold out" : status(x, now)} /></div>
            <p className="text-sm text-slate-600">{when(x.start)}, {x.venue}</p>
            <p className="text-sm">{BLOCKS.map((b) => "Block " + b + ": " + (left(tickets, x, b) > 0 ? left(tickets, x, b) + " left" : "full")).join(". ")}.</p>
            <button className={btn} disabled={!!reason(x)} onClick={() => pick(x)}>{reason(x) || "Get ticket"}</button>
          </div>
        ))}
      </div>
    );
  return (
    <div className={panel}>
      <button className={alt} onClick={() => setM(null)}>Back to matches</button>
      <h2 className="text-xl font-bold">{label(m)}</h2>
      <p className="text-sm text-slate-600">{when(m.start)}, {m.venue}. Registration closes {when(regCloses(m))}.</p>
      {[["name", "Full name"], ["email", "Email"], ["cnic", "CNIC (13 digits)"]].map(([k, l]) => (
        <label key={k} className="block">{l}<input className={field} value={f[k]} onChange={set(k)} /></label>
      ))}
      <label className="block">Block<select className={field} value={f.block} onChange={set("block")}>{BLOCKS.map((b) => <option key={b} value={b} disabled={left(tickets, m, b) <= 0}>{b} ({left(tickets, m, b) > 0 ? left(tickets, m, b) + " left" : "full"})</option>)}</select></label>
      <label className="flex gap-2"><input type="checkbox" checked={f.consent} onChange={set("consent")} />I am 18 or older and agree to my face data being used for entry and incident review. It is deleted within 30 days unless an incident is open.</label>
      {f.consent && <Camera photo={photo} onShot={(p) => { setPhoto(p); setLive(false); }} />}
      {photo && <label className="flex gap-2"><input type="checkbox" checked={live} onChange={(e) => setLive(e.target.checked)} />Liveness check passed (demo: MediaPipe blink test goes here)</label>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button className={btn} disabled={!f.consent || !photo || !live} onClick={issue}>Get ticket</button>
    </div>
  );
}
