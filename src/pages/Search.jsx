import { Search as SearchIcon, X } from "lucide-react";
import { useState } from "react";
import MusicCard from "../components/MusicCard";
import { songs } from "../data/musicData";

function Search() {
  const [query, setQuery] = useState("");

  const filteredSongs = songs.filter((song) =>
    `${song.title} ${song.artist}`
      .toLowerCase()
      .includes(query.toLowerCase().trim())
  );

  const clearSearch = () => {
    setQuery("");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="p-5 pb-32 md:p-8 md:pb-32 lg:p-10 lg:pb-32">

        {/* Heading */}
        <h1 className="text-3xl font-bold md:text-4xl">
          Search
        </h1>

        <p className="mt-2 text-gray-400">
          Find your favorite songs and artists.
        </p>

        {/* Search Box */}
        <div className="relative mt-8 max-w-2xl">

          <SearchIcon
            size={21}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search songs or artists..."
            className="w-full rounded-2xl border border-white/10 bg-white/5 py-4 pl-12 pr-12 text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500 focus:bg-white/10"
          />

          {query && (
            <button
              onClick={clearSearch}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-white"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Results */}
        <section className="mt-10">

          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold">
              {query ? "Search Results" : "All Songs"}
            </h2>

            {query && (
              <span className="text-sm text-gray-500">
                {filteredSongs.length} result
                {filteredSongs.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {filteredSongs.length > 0 ? (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {filteredSongs.map((song) => (
                <MusicCard
                  key={song.id}
                  song={song}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center">
              <SearchIcon
                size={40}
                className="mx-auto text-gray-600"
              />

              <p className="mt-4 text-lg font-medium">
                No songs found
              </p>

              <p className="mt-2 text-sm text-gray-400">
                Try searching for another song or artist.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Search;