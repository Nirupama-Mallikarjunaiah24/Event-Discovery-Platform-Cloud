export default function StatusBadge({ code }: { code?: string }) {
const m: Record<string,string> = { onsale: "bg-green-500", offsale: "bg-red-500", canceled: "bg-black", postponed: "bg-orange-500", rescheduled: "bg-orange-500" };
const key = (code||"").toLowerCase();
const label = key ? key.replace(/\b\w/g, c=>c.toUpperCase()) : "";
return label ? <span className={`rounded-full px-3 py-1 text-xs text-white ${m[key]||"bg-white/20"}`}>{label}</span> : null;
}
