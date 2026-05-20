import { Routes, Route } from "react-router-dom";
import SearchPage from "./routes/SearchPage";
import FavoritesPage from "./routes/FavoritesPage";
import EventPage from "./routes/EventPage";
import Navbar from "./components/Navbar";
import { Toaster } from "sonner";

export default function App() {
  return (
    <div className="min-h-screen bg-white text-black">
      <Navbar />
      <main className="p-4">
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/event/:id" element={<EventPage />} />
        </Routes>
      </main>
      <Toaster richColors position="top-right" />
    </div>
  );
}
