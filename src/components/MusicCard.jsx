function MusicCard({ song }) {
  return (
    <div className="group min-w-[150px] cursor-pointer md:min-w-[180px]">
      {/* Album Image */}
      <div className="relative aspect-square overflow-hidden rounded-2xl">
        <img
          src={song.image}
          alt={song.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
        />
      </div>

      {/* Song Details */}
      <h3 className="mt-3 truncate font-semibold">
        {song.title}
      </h3>

      <p className="mt-1 truncate text-sm text-gray-400">
        {song.artist}
      </p>
    </div>
  );
}

export default MusicCard;