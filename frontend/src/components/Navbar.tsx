import { Link, useLocation } from "react-router-dom";
import { cn } from "../utils";
import { Menu } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <nav className="bg-white text-black shadow-sm">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">
        {/* Left side: site title */}
        <Link
          to="/"
          className="text-xl font-semibold hover:text-gray-600 transition-colors"
        >
          Events Around
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex gap-6">
          <Link
            to="/"
            className={cn(
              "hover:text-gray-600 transition-colors",
              location.pathname === "/" || location.pathname.startsWith("/search")
                ? "text-black font-semibold underline underline-offset-4"
                : "text-gray-700"
            )}
          >
            🔍 Search
          </Link>
          <Link
            to="/favorites"
            className={cn(
              "hover:text-gray-600 transition-colors",
              location.pathname.startsWith("/favorites")
                ? "text-black font-semibold underline underline-offset-4"
                : "text-gray-700"
            )}
          >
            ❤️ Favorites
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden p-2 text-gray-700 hover:text-black transition-colors"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <Link
            to="/"
            onClick={() => setOpen(false)}
            className={cn(
              "block px-4 py-2 hover:bg-gray-100 transition-colors",
              location.pathname === "/" || location.pathname.startsWith("/search")
                ? "font-semibold underline underline-offset-4 text-black"
                : "text-gray-700"
            )}
          >
            🔍 Search
          </Link>
          <Link
            to="/favorites"
            onClick={() => setOpen(false)}
            className={cn(
              "block px-4 py-2 hover:bg-gray-100 transition-colors",
              location.pathname.startsWith("/favorites")
                ? "font-semibold underline underline-offset-4 text-black"
                : "text-gray-700"
            )}
          >
            ❤️ Favorites
          </Link>
        </div>
      )}
    </nav>
  );
}
