export function Switch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
return (
<button onClick={() => onChange(!checked)} className={`inline-flex h-6 w-10 items-center rounded-full ${checked ? "bg-emerald-500" : "bg-white/20"}`}>
<span className={`h-5 w-5 rounded-full bg-white transition ${checked ? "translate-x-5" : "translate-x-0"}`} />
</button>
);
}