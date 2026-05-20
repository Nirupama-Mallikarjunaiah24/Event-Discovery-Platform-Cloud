// src/routes/SearchPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom"; // 👈 added
import SearchForm from "../components/SearchForm";
import ResultCard from "../components/ResultCard";
import type { TMEvent } from "../lib/types";

export default function SearchPage() {
  const [results, setResults] = useState<TMEvent[]>([]);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const navigate = useNavigate(); // 👈 added

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
    
      <SearchForm
        onResults={(list) => {
          setResults(list);
          setHasSearched(true);
        }}
        onSearching={setSearching}
      />

      {/* Spinner */}
      {searching && (
        <div className="mt-12 flex flex-col items-center gap-3 text-gray-500">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-gray-200 border-t-gray-400" />
          <p className="text-sm">Searching for events...</p>
        </div>
      )}

      {/* First visit empty hint */}
      {!searching && !hasSearched && (
        <div className="mt-16 flex flex-col items-center gap-3 text-gray-500">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-10 w-10 text-gray-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <p className="text-sm">
            Enter search criteria and click{" "}
            <span className="font-medium">Search Events</span>
          </p>
        </div>
      )}

      {/* No results after a search */}
      {!searching && hasSearched && results.length === 0 && (
        <div className="mt-16 text-center text-gray-500">
          <svg
            className="mx-auto mb-2 h-12 w-12 text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="8" strokeWidth="2" />
            <path
              d="m21 21-4.35-4.35"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <h3 className="text-base font-semibold text-gray-700 mb-1">
            Nothing found
          </h3>
          <p>Update your query to find events near you</p>
        </div>
      )}

      {/* Results grid */}
      {!searching && results.length > 0 && (
        <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((ev) => (
            <ResultCard
              key={ev.id || ev.url || ev.name}
              ev={ev}
              onOpen={() => navigate(`/event/${ev.id}`)} // 👈 enables click-to-open
            />
          ))}
        </div>
      )}
    </div>
  );
}
