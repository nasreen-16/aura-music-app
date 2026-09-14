import { Play } from "lucide-react";

function PlaylistCard({ playlist }) {
  return (
    <div className="group min-w-[220px] cursor-pointer rounded-2xl bg-white/5 p-3 transition duration-300 hover:bg-white/10 md:min-w-[240px]">
      
      {/* Playlist Image */}
      <div className="relative aspect-square overflow-hidden rounded-xl">
        <img
          src={playlist.image}
          alt={playlist.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        {/* Play Button */}
        <button className="absolute bottom-3 right-3 flex h-12 w-12 translate-y-3 items-center justify-center rounded-full bg-purple-600 opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-purple-500">
          <Play size={20} fill="white" />
        </button>
      </div>

      {/* Playlist Details */}
      <h3 className="mt-4 font-semibold">
        {playlist.title}
      </h3>

      <p className="mt-1 line-clamp-2 text-sm text-gray-400">
        {playlist.description}
      </p>
    </div>
  );
}

export default PlaylistCard;