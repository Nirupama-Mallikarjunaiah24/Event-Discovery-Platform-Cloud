import React from "react";
import type { TMEvent } from "./types";
import { toast } from "sonner";

type Ctx = {
  ids: Set<string>;
  list: TMEvent[];
  add: (ev: TMEvent) => Promise<void>;
  remove: (id: string) => Promise<void>;
  toggle: (ev: TMEvent) => Promise<void>;
};

const FavoritesContext = React.createContext<Ctx | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = React.useState<TMEvent[]>([]);
  const ids = React.useMemo(() => new Set(list.map((e) => e.id)), [list]);

  // initial load from MongoDB
  React.useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/favorites");
        const data = await r.json();

        const normalized: TMEvent[] = (data || []).map((d: any) => ({
          id: d.id || d.eventId,
          name: d.name,
          url: d.url,
          images: d.image ? [{ url: d.image }] : [],
          dates: d.date ? { start: { localDate: d.date } } : undefined,
          _embedded: d.venue ? { venues: [{ name: d.venue }] } : undefined,
          classifications: d.segment
            ? [{ segment: { name: d.segment } }]
            : undefined,
        }));

        setList(normalized);
      } catch (err) {
        console.error("❌ Failed to load favorites:", err);
      }
    })();
  }, []);

  const add = React.useCallback(
    async (ev: TMEvent) => {
      if (!ev.id) return;

      await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: ev.id,
          name: ev.name,
          image: ev.images?.[0]?.url,
          date: ev.dates?.start?.localDate,
          venue: ev._embedded?.venues?.[0]?.name,
          segment: ev.classifications?.[0]?.segment?.name,
          url: ev.url,
        }),
      });

      setList((cur) => (ids.has(ev.id) ? cur : [...cur, ev]));
      toast.success(`${ev.name} added to favorites`, {
        action: { label: "Undo", onClick: () => remove(ev.id) },
      });
    },
    [ids]
  );

  const remove = React.useCallback(async (id: string) => {
    await fetch(`/api/favorites/${encodeURIComponent(id)}`, { method: "DELETE" });
    setList((cur) => cur.filter((e) => e.id !== id));
    toast.error("Removed from favorites", { description: "Event removed" });
  }, []);

  const toggle = React.useCallback(
    async (ev: TMEvent) => {
      if (ids.has(ev.id)) await remove(ev.id);
      else await add(ev);
    },
    [ids, add, remove]
  );

  const value: Ctx = React.useMemo(
    () => ({ ids, list, add, remove, toggle }),
    [ids, list, add, remove, toggle]
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = React.useContext(FavoritesContext);
  if (!ctx) throw new Error("FavoritesProvider missing");
  return ctx;
}
