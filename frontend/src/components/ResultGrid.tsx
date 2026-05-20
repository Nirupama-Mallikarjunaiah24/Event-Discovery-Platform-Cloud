import type { TMEvent } from "../lib/types";
import ResultCard from "./ResultCard";


export default function ResultGrid({ events }: { events: TMEvent[] }) {
if (!events.length) return <div className="rounded-2xl border border-white/10 p-8 text-center text-white/70">No results available</div>;
return (
<div className="flex flex-col gap-3">
{events.map((e) => <ResultCard key={e.id} ev={e} />)}
</div>
);
}