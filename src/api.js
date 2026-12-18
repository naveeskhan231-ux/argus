// Start of the FastAPI client. The screens still use in-memory demo data;
// replace their state updates with these calls one module at a time.
const BASE = import.meta.env.VITE_API_URL || "/api";

async function call(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error((await res.text()) || res.statusText);
  return res.json();
}

export const api = {
  register: (data) => call("/tickets", { method: "POST", body: JSON.stringify(data) }),
  checkEntry: (data) => call("/gate/verify", { method: "POST", body: JSON.stringify(data) }),
  incidents: () => call("/incidents"),
  review: (id, body) => call("/incidents/" + id + "/review", { method: "POST", body: JSON.stringify(body) }),
  verifyReport: (id) => call("/reports/" + id),
};
