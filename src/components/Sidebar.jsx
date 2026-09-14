import { Home, Search, Library, Plus } from "lucide-react";

function Sidebar({ currentPage, setCurrentPage }) {
  return (
    <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-64 flex-col border-r border-white/10 bg-[#0d0d0d] p-6">

      <h1 className="mb-10 text-3xl font-bold tracking-wide">
        AURA<span className="text-purple-500">.</span>
      </h1>

      <nav className="flex flex-col gap-3">

        <button
          onClick={() => setCurrentPage("home")}
          className={`flex items-center gap-4 rounded-xl px-4 py-3 text-left ${
            currentPage === "home"
              ? "bg-white/10 text-white"
              : "text-gray-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <Home size={21} />
          <span>Home</span>
        </button>

        <button
          onClick={() => setCurrentPage("search")}
          className={`flex items-center gap-4 rounded-xl px-4 py-3 text-left ${
            currentPage === "search"
              ? "bg-white/10 text-white"
              : "text-gray-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <Search size={21} />
          <span>Search</span>
        </button>

        <button
          onClick={() => setCurrentPage("library")}
          className={`flex items-center gap-4 rounded-xl px-4 py-3 text-left ${
            currentPage === "library"
              ? "bg-white/10 text-white"
              : "text-gray-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <Library size={21} />
          <span>Library</span>
        </button>

      </nav>

      <div className="mt-auto">
        <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-3 font-medium hover:bg-purple-500">
          <Plus size={20} />
          Create Playlist
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;