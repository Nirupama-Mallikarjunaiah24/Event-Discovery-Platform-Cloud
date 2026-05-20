import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, endpoints } from "../lib/api";
import type { TMEvent } from "../lib/types";
import { SEGMENTS } from "../utils";

type Props = {
  onResults: (list: TMEvent[]) => void;
  onSearching?: (v: boolean) => void;
};

const IPINFO_TOKEN = import.meta.env.VITE_IPINFO_TOKEN as string | undefined;
const GMAPS_KEY   = import.meta.env.VITE_GOOGLE_MAPS_KEY as string | undefined;

export default function SearchForm({ onResults, onSearching }: Props) {
  const [keyword, setKeyword]   = useState("");
  const [category, setCategory] = useState("All");
  const [distance, setDistance] = useState(10);
  const [location, setLocation] = useState("");
  const [auto, setAuto]         = useState(false);
  const [errors, setErrors] = useState<{ keyword?: string; location?: string; distance?: string }>({});
  const [loading, setLoading]   = useState(false);
  const [coords, setCoords]     = useState<{lat:number; lon:number} | null>(null);
  const coordsRef = useRef(coords);
  useEffect(()=>{ coordsRef.current = coords; },[coords]);

  const [kwItems, setKwItems]   = useState<string[]>([]);
  const [kwLoading, setKwLoading] = useState(false);
  const suggestOpen = kwItems.length > 0;
  const debRef = useRef<number | null>(null);

  const runSuggest = useCallback(async (q: string) => {
    if (!q.trim()) { setKwItems([]); return; }
    try {
      setKwLoading(true);
      const data = await api<any>(endpoints.suggest(q));
      const names: string[] =
        data?._embedded?.attractions?.slice(0, 6)?.map((a: any) => a?.name).filter(Boolean) || [];
      const list = Array.from(new Set([q, ...names])).slice(0, 6);
      setKwItems(list);
    } catch {
      setKwItems([q]);
    } finally {
      setKwLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debRef.current) window.clearTimeout(debRef.current);
    if (!keyword) { setKwItems([]); return; }
    debRef.current = window.setTimeout(() => runSuggest(keyword), 300);
    return () => { if (debRef.current) window.clearTimeout(debRef.current); };
  }, [keyword, runSuggest]);

  const geocode = useCallback(async (addr: string) => {
    if (!GMAPS_KEY) throw new Error("Missing VITE_GOOGLE_MAPS_KEY");
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(addr)}&key=${GMAPS_KEY}`;
    const r = await fetch(url);
    const j = await r.json();
    const loc = j?.results?.[0]?.geometry?.location;
    if (!loc) throw new Error("Invalid address");
    const c = { lat: loc.lat, lon: loc.lng };
    setCoords(c);
    return c;
  }, []);

  useEffect(() => {
    let cancelled = false;
    const detect = async () => {
      if (!auto) return;
      setErrors((e)=>({ ...e, location: undefined }));
      setLocation("");
      setCoords(null);
      try {
        if (!IPINFO_TOKEN) throw new Error("Missing VITE_IPINFO_TOKEN");
        const data = await (await fetch(`https://ipinfo.io?token=${IPINFO_TOKEN}`)).json();
        const city = data?.city || data?.region || data?.country;
        if (!city) throw new Error("Unable to detect city");
        setLocation("");
        const c = await geocode(city);
        if (!cancelled) setCoords(c);
      } catch {
        if (!cancelled) {
          setAuto(false);
          setErrors((e)=>({ ...e, location: "Auto-detect failed. Enter a location." }));
        }
      }
    };
    detect();
    return () => { cancelled = true; };
  }, [auto, geocode]);

  const validate = useCallback(() => {
  const next: typeof errors = {};

  if (!keyword.trim()) next.keyword = "Keyword is required.";
  if (!auto && !location.trim())
    next.location = "Provide a location or enable auto-detect.";
  
  // ✅ NEW distance validation
  if (distance > 1000) next.distance = "Cannot exceed 1000 miles.";
  else if (distance <= 0) next.distance = "Must be greater than 0.";

  setErrors(next);
  return Object.keys(next).length === 0;
}, [keyword, location, auto, distance]);


  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setKwItems([]);
    if (!validate()) return;

    try {
      setLoading(true);
      onSearching?.(true);
      if (auto) {
        if (!coordsRef.current) {
          setErrors((e)=>({ ...e, location: "Location is still resolving. Try again." }));
          return;
        }
      } else if (location.trim()) {
        await geocode(location.trim());
      }

      const c = coordsRef.current;
      if (!c) {
        setErrors((e)=>({ ...e, location: "Location is still resolving. Try again." }));
        return;
      }

      const data = await api<any>(endpoints.events({
        keyword: keyword.trim(),
        segmentId: SEGMENTS[category] ?? undefined,
        radius: distance,
        unit: "miles",
        lat: c.lat,
        lon: c.lon,
      }));

      const list: TMEvent[] = (data?._embedded?.events || [])
        .slice(0, 20)
        .sort((a:any,b:any)=>{
          const ad=(a?.dates?.start?.localDate||"")+ (a?.dates?.start?.localTime||"");
          const bd=(b?.dates?.start?.localDate||"")+ (b?.dates?.start?.localTime||"");
          return ad.localeCompare(bd);
        });
        console.log("Fetched data:", data);
        console.log("Parsed list:", list);

      onResults(list);
    } finally {
      setLoading(false);
      onSearching?.(false);
    }
  };

  const showClear = useMemo(() => !!keyword, [keyword]);

  return (
    <form
  onSubmit={onSubmit}
  className="mx-auto mb-6 max-w-6xl bg-white px-5 py-4 text-black"
>

  <div className="grid grid-cols-12 items-center gap-5">
  {/* Keyword */}
  <div className="col-span-12 sm:col-span-3">
    <label className="mb-1 block text-xs font-medium text-gray-700">
      Keywords <span className="text-red-500">*</span>
    </label>
    <div className="relative">
  <input
    value={keyword}
    onChange={(e) => setKeyword(e.target.value)}
    placeholder="Search for events…"
    className={`w-full rounded-md border px-3 py-2 pr-10 text-xs bg-white text-black placeholder:text-gray-400 ${
  errors.keyword ? "border-red-400" : "border-gray-300"
} focus:ring-2 focus:ring-gray-300`}
    aria-invalid={!!errors.keyword}
  />
  {/* Clear button */}
  {showClear && (
    <button
      type="button"
      onClick={() => setKeyword("")}
      aria-label="Clear keyword"
      className="absolute right-8 top-1/2 -translate-y-1/2 text-lg leading-none text-gray-400 hover:text-gray-700"
    >
      ×
    </button>
  )}
  {/* Loading icon */}
  {kwLoading && (
    <div className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-sm">
      ⏳
    </div>
  )}
  {/* Suggestion dropdown */}
  {suggestOpen && (
    <div className="absolute z-20 mt-1 w-full rounded-md border border-gray-300 bg-white p-1 shadow-lg">
      {kwItems.map((s, i) => (
        <button
          key={i}
          type="button"
          className="block w-full rounded-md px-2 py-2 text-left text-xs text-black hover:bg-gray-100"
          onClick={() => {
            setKeyword(s);
            setKwItems([]);
          }}
        >
          {s}
        </button>
      ))}
    </div>
  )}
</div>

{/* Error placeholder with fixed height */}
<div className="h-4 mt-1">
  {errors.keyword && (
    <p className="text-[11px] text-red-500 leading-tight">
      {errors.keyword}
    </p>
  )}
</div>


  </div>

  {/* Category */}
<div className="col-span-6 sm:col-span-2 flex flex-col justify-end">
  <label className="mb-1 block text-xs font-medium text-gray-700">
  Category <span className="text-red-500">*</span>
</label>

  <select
    value={category}
    onChange={(e)=>setCategory(e.target.value)}
    className={`w-full rounded-md border px-3 py-2 pr-10 text-xs bg-white text-black placeholder:text-gray-400 ${
  errors.keyword ? "border-red-400" : "border-gray-300"
} focus:ring-2 focus:ring-gray-300`}
  >
    {["All","Music","Sports","Arts_&_Theatre","Film","Miscellaneous"].map((k)=>(
      <option key={k} value={k}>{k.replace("_&_"," & ").replace("_"," ")}</option>
    ))}
  </select>
  <div className="h-4 mt-1" /> {/* maintains consistent bottom padding */}
</div>


  {/* Location + Auto-detect */}
  <div className="col-span-12 sm:col-span-3">
    <div className="flex items-center justify-between mb-1">
      <label className="text-xs font-medium text-gray-700">
        Location <span className="text-red-500">*</span>
      </label>
      <div className="flex items-center gap-1 text-xs select-none">
        <span>Auto-detect</span>
        <button
          type="button"
          onClick={() => setAuto((v) => !v)}
          className={`relative w-8 h-4 rounded-full border transition-all ${
            auto ? "bg-green-500/20 border-green-400" : "bg-gray-700 border-gray-500"
          }`}
        >
          <span
            className={`absolute top-[2px] left-[2px] h-3 w-3 bg-white rounded-full shadow-sm transition-transform ${
              auto ? "translate-x-4 ring-2 ring-green-400" : "translate-x-0"
            }`}
          />
        </button>
      </div>
    </div>
    <input
      value={location}
      onChange={(e) => setLocation(e.target.value)}
      disabled={auto}
      placeholder={auto ? "Location will be auto-detected" : "Enter city, district or street…"}
      className={`w-full rounded-md border px-3 py-2 pr-10 text-xs bg-white text-black placeholder:text-gray-400 ${
  errors.keyword ? "border-red-400" : "border-gray-300"
} focus:ring-2 focus:ring-gray-300`}

    />
    <div className="h-4 mt-1">
  {errors.location && (
    <p className="text-[11px] text-red-500 leading-tight">
      {errors.location}
    </p>
  )}
</div>

  </div>

  {/* Distance */}
<div className="col-span-6 sm:col-span-1 flex flex-col justify-end mt-[2px]">
  <label className="mb-1 block text-xs font-medium text-gray-700">
    Distance <span className="text-red-500">*</span>
  </label>

  <div className="relative flex items-center w-[180%] max-w-[200px]">
    <input
      type="number"
      min={0}
      max={1000}
      value={distance}
      onChange={(e) => {
        const val = Number(e.target.value);
        if (val > 1000) {
          setErrors((err) => ({
            ...err,
            distance: "Distance cannot exceed 1000 miles.",
          }));
        } else {
          setErrors((err) => ({ ...err, distance: undefined }));
          setDistance(val);
        }
      }}
      className={`w-full rounded-md border px-3 py-2 pr-10 text-xs bg-white text-black placeholder:text-gray-400 ${
  errors.keyword ? "border-red-400" : "border-gray-300"
} focus:ring-2 focus:ring-gray-300`}


    />
    <span className="ml-1 text-[11px] text-gray-400 whitespace-nowrap">miles</span>
  </div>

  {/* Fixed height to prevent shifting on error */}
  <div className="h-[18px] mt-[3px]">
    {errors.distance && (
      <p className="text-[11px] text-red-500 leading-tight">
        {errors.distance}
      </p>
    )}
  </div>
</div>




  {/* Search Button */}
  <div className="col-span-6 sm:col-span-2 flex items-end justify-end pl-4">
    <button
      type="submit"
      disabled={loading}
      className="h-[42px] w-full sm:w-auto rounded-md bg-black px-4 text-xs font-medium text-white hover:bg-gray-800 disabled:opacity-60 transition-colors"
    >
      {loading ? "Searching…" : "Search Events"}
    </button>
  </div>
</div>

</form>
  );
}
