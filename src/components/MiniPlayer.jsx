import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
} from "lucide-react";
import { useState } from "react";

function MiniPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [liked, setLiked] = useState(false);
  const [progress, setProgress] = useState(35);

  return (
    <div className="fixed bottom-0 left-0 z-50 w-full border-t border-white/10 bg-[#111111]/95 px-3 py-3 backdrop-blur-xl lg:left-64 lg:w-[calc(100%-16rem)]">
      
      <div className="mx-auto flex max-w-7xl items-center gap-3 md:gap-5">

        {/* Album Art */}
        <img
          src="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f"
          alt="Midnight Dreams"
          className="h-12 w-12 shrink-0 rounded-lg object-cover md:h-14 md:w-14"
        />

        {/* Song Details */}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold">
            Midnight Dreams
          </h3>

          <p className="truncate text-xs text-gray-400">
            Luna Waves
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 md:gap-5">

          {/* Previous */}
          <button
            className="hidden text-gray-400 transition hover:text-white sm:block"
          >
            <SkipBack size={20} />
          </button>

          {/* Play / Pause */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition hover:scale-105 md:h-10 md:w-10"
          >
            {isPlaying ? (
              <Pause size={17} fill="black" />
            ) : (
              <Play size={17} fill="black" />
            )}
          </button>

          {/* Next */}
          <button
            className="hidden text-gray-400 transition hover:text-white sm:block"
          >
            <SkipForward size={20} />
          </button>

        </div>

        {/* Like */}
        <button
          onClick={() => setLiked(!liked)}
          className={`hidden transition md:block ${
            liked
              ? "text-pink-500"
              : "text-gray-400 hover:text-white"
          }`}
        >
          <Heart
            size={20}
            fill={liked ? "currentColor" : "none"}
          />
        </button>

      </div>

      {/* Progress */}
      <div className="mx-auto mt-2 max-w-7xl">
        <input
          type="range"
          min="0"
          max="100"
          value={progress}
          onChange={(e) => setProgress(e.target.value)}
          className="h-1 w-full cursor-pointer accent-purple-500"
        />
      </div>

    </div>
  );
}

export default MiniPlayer;