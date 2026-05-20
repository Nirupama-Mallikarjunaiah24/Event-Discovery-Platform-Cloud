export function Select({ value, onChange, children }: any) {
return (
<select value={value} onChange={onChange} className="w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white">
{children}
</select>
);
}