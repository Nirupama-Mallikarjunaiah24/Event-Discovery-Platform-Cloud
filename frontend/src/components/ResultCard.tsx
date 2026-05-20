import { useFavorites } from "../lib/useFavorites";
import type { TMEvent } from "../lib/types";

type Props = {
  ev: TMEvent;
  onOpen?: () => void;
};

export default function ResultCard({ ev, onOpen }: Props) {
  const { ids, toggle } = useFavorites();
  const isFavorite = ids.has(ev.id);

  const image =
    ev.images?.find((img) => img?.url)?.url ||
    "https://via.placeholder.com/400x300?text=No+Image";

  const date =
    ev.dates?.start?.localDate && ev.dates?.start?.localTime
      ? `${ev.dates.start.localDate}, ${ev.dates.start.localTime.slice(0, 5)}`
      : ev.dates?.start?.localDate || "—";

  const venue = ev._embedded?.venues?.[0]?.name || "—";
  const segment = ev.classifications?.[0]?.segment?.name || "General";

  return (
    <div
      onClick={onOpen}
      className="group relative flex flex-col rounded-2xl overflow-hidden bg-white text-black border border-gray-200 shadow-sm hover:shadow-md transition cursor-pointer"
    >
      {/* Image */}
      <div className="relative bg-white">
        <img
          src={image}
          alt={ev.name}
          className="h-56 w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Top tags */}
        <div className="absolute top-2 left-2 flex gap-2">
          <span className="bg-white text-xs font-medium text-gray-800 px-2 py-[2px] rounded-md shadow-sm">

            {segment}
          </span>
        </div>

        <div className="absolute top-2 right-2">
         <span className="bg-white text-xs font-medium text-gray-800 px-2 py-[2px] rounded-md shadow-sm">
            {date}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-white mt-auto">
        <div className="max-w-[80%]">
          <h3 className="text-sm font-semibold text-black truncate">{ev.name}</h3>
<p className="text-xs text-gray-600 truncate">{venue}</p>

        </div>

        {/* Heart Toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggle(ev);
          }}
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-100 transition"

        >
          {isFavorite ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="red"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="red"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21.8 8.38c0-2.49-2.01-4.5-4.5-4.5-1.66 0-3.12.9-3.93 2.24a4.502 4.502 0 0 0-3.93-2.24 4.5 4.5 0 0 0-4.5 4.5c0 5.25 8.43 10.69 8.43 10.69s8.43-5.44 8.43-10.69z"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              className="w-5 h-5 text-gray-500 hover:text-red-500 transition-colors"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21.8 8.38c0-2.49-2.01-4.5-4.5-4.5-1.66 0-3.12.9-3.93 2.24a4.502 4.502 0 0 0-3.93-2.24 4.5 4.5 0 0 0-4.5 4.5c0 5.25 8.43 10.69 8.43 10.69s8.43-5.44 8.43-10.69z"
              />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
