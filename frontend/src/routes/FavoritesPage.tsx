import ResultCard from "../components/ResultCard";
import { useFavorites } from "../lib/useFavorites";
import { useNavigate } from "react-router-dom";

export default function FavoritesPage() {
  const { list } = useFavorites();
  const navigate = useNavigate();

  return (
    <div className="px-6 py-8 bg-white text-black min-h-screen">
      <h1 className="text-2xl font-semibold mb-4">Favorites</h1>

      {list.length === 0 ? (
        <p className="text-gray-600">No favorites yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((ev) => (
            <ResultCard
              key={ev.id || ev.url || ev.name}
              ev={ev}
              onOpen={() => navigate(`/event/${ev.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
