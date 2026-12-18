const tone = {
  Upcoming: "bg-sky-100 text-sky-800", "Gates open": "bg-emerald-100 text-emerald-800", Live: "bg-red-100 text-red-700",
  Finished: "bg-slate-200 text-slate-600", Cancelled: "bg-slate-200 text-slate-500", "Sold out": "bg-amber-100 text-amber-800",
};
export const Pill = ({ text }) => <span className={"rounded-full px-2 py-0.5 text-xs font-semibold " + (tone[text] || "")}>{text}</span>;
export const Bar = ({ label, value, max, color = "bg-emerald-500" }) => (
  <div className="text-sm">
    <div className="flex justify-between"><span>{label}</span><span>{value} / {max}</span></div>
    <div className="h-2 rounded-full bg-slate-200"><div className={"h-2 rounded-full " + color} style={{ width: Math.min(100, (value / Math.max(max, 1)) * 100) + "%" }} /></div>
  </div>
);
