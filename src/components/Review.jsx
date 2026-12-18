import { useState, useRef, useEffect } from "react";
import { btn, alt, panel } from "../ui";

export default function Review({ incident: i, update }) {
  const [seen, setSeen] = useState(false);
  async function decide(status) {
    let hash = "";
    if (status === "Approved") {
      const bytes = new TextEncoder().encode(JSON.stringify(i));
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    }
    update({ ...i, status, hash });
  }
  return (
    <div className={panel}>
      <h3 className="text-lg font-bold">{i.id}, {i.match}, block {i.block}: {i.status}</h3>
      <p className="rounded bg-stone-200 p-6 text-center">Evidence clip from the server appears here</p>
      <p className="font-semibold">Possible persons, not proof of involvement</p>
      {i.candidates.length === 0 && <p>No entered fans in this block.</p>}
      {i.candidates.map((c) => <p key={c.id}>{c.name} ({c.id}), simulated score {c.score}</p>)}
      {i.status === "Pending" && (
        <>
          <label className="flex gap-2"><input type="checkbox" checked={seen} onChange={(e) => setSeen(e.target.checked)} />I reviewed the evidence</label>
          <div className="flex gap-2">
            <button className={btn} disabled={!seen} onClick={() => decide("Approved")}>Approve report</button>
            <button className={alt} onClick={() => decide("Dismissed")}>Dismiss alert</button>
          </div>
        </>
      )}
      {i.hash && <p className="break-all text-sm">Verify this report with ID {i.id}. SHA-256: {i.hash}</p>}
    </div>
  );
}
