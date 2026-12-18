import { useState, useRef, useEffect } from "react";
import { field, panel } from "../ui";

// Public page: no names, photos or candidates.
export default function Verify({ incidents }) {
  const [id, setId] = useState("");
  const found = incidents.find((i) => i.id === id.trim() && i.status === "Approved");
  return (
    <div className={panel}>
      <h2 className="text-2xl font-bold">Verify a report</h2>
      <label className="block">Report ID<input className={field} value={id} onChange={(e) => setId(e.target.value)} placeholder="INC-1" /></label>
      {id && (found ? <p className="break-all">Genuine report, approved. Recorded {found.time}. SHA-256: {found.hash}</p> : <p>No approved report has this ID.</p>)}
    </div>
  );
}
