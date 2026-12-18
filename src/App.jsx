import { useState, useEffect } from "react";
import { ROLES, seed, when } from "./ui";
import Matches from "./components/Matches";
import Register from "./components/Register";
import Gate from "./components/Gate";
import Control from "./components/Control";
import Review from "./components/Review";
import Verify from "./components/Verify";
import Dashboard from "./components/Dashboard";

export default function App() {
  const [d0] = useState(seed);
  const [role, setRole] = useState("Fan");
  const [page, setPage] = useState("Register");
  const [matches, setMatches] = useState(d0.matches);
  const [tickets, setTickets] = useState(d0.tickets);
  const [incidents, setIncidents] = useState([]);
  const [audit, setAudit] = useState([]);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 15000); return () => clearInterval(t); }, []);
  const log = (text) => setAudit((a) => [new Date().toLocaleTimeString() + "  " + text, ...a]);
  const s = { now, matches, setMatches, tickets, setTickets, incidents, setIncidents, audit, log };
  const update = (n) => { setIncidents(incidents.map((i) => (i.id === n.id ? n : i))); log(n.id + " " + n.status); };
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 md:flex">
      <aside className="bg-slate-900 p-4 text-slate-200 md:min-h-screen md:w-60">
        <h1 className="border-l-4 border-amber-400 pl-3 text-2xl font-black text-white">ARGUS</h1>
        <label className="mt-4 block text-xs">Demo role (real login uses JWT)
          <select className="mt-1 w-full rounded-lg bg-slate-800 p-2 text-sm" value={role} onChange={(e) => { setRole(e.target.value); setPage(ROLES[e.target.value][0]); }}>{Object.keys(ROLES).map((r) => <option key={r}>{r}</option>)}</select>
        </label>
        <nav className="mt-4 flex gap-2 overflow-x-auto md:flex-col">
          {[...ROLES[role], "Verify"].map((p) => (
            <button key={p} onClick={() => setPage(p)} className={"whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm " + (page === p ? "bg-amber-400 font-semibold text-slate-900" : "hover:bg-slate-800")}>{p}</button>
          ))}
        </nav>
        <p className="mt-4 hidden text-xs text-slate-400 md:block">Server time<br />{when(now)}</p>
      </aside>
      <main className="mx-auto w-full max-w-4xl space-y-4 p-4 md:p-8">
        <h2 className="text-2xl font-bold">{page}</h2>
        {page === "Matches" && <Matches {...s} />}
        {page === "Register" && <Register {...s} />}
        {page === "Gate" && <Gate {...s} />}
        {page === "Control room" && <Control {...s} />}
        {page === "Dashboard" && <Dashboard {...s} />}
        {page === "Incidents" && (incidents.length ? incidents.map((i) => <Review key={i.id} incident={i} update={update} />) : <p>No alerts yet. Raise one in the control room.</p>)}
        {page === "Verify" && <Verify {...s} />}
      </main>
    </div>
  );
}
