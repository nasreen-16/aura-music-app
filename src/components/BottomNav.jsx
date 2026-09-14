import { Home, Search, Library } from "lucide-react";

function BottomNav({ currentPage, setCurrentPage }) {
  return (
    <nav className="fixed bottom-0 left-0 z-50 flex w-full items-center justify-around border-t border-white/10 bg-[#0d0d0d]/95 px-4 py-3 backdrop-blur lg:hidden">

      <button
        onClick={() => setCurrentPage("home")}
        className={`flex flex-col items-center gap-1 ${
          currentPage === "home"
            ? "text-purple-400"
            : "text-gray-400"
        }`}
      >
        <Home size={22} />
        <span className="text-xs">Home</span>
      </button>

      <button
        onClick={() => setCurrentPage("search")}
        className={`flex flex-col items-center gap-1 ${
          currentPage === "search"
            ? "text-purple-400"
            : "text-gray-400"
        }`}
      >
        <Search size={22} />
        <span className="text-xs">Search</span>
      </button>

      <button
        onClick={() => setCurrentPage("library")}
        className={`flex flex-col items-center gap-1 ${
          currentPage === "library"
            ? "text-purple-400"
            : "text-gray-400"
        }`}
      >
        <Library size={22} />
        <span className="text-xs">Library</span>
      </button>

    </nav>
  );
}

export default BottomNav;