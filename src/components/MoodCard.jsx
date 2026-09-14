function MoodCard({ mood }) {
  return (
    <button className="group flex min-w-[130px] flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-5 transition duration-300 hover:-translate-y-1 hover:bg-purple-500/20">
      
      <span className="text-4xl transition duration-300 group-hover:scale-110">
        {mood.emoji}
      </span>

      <span className="font-medium">
        {mood.name}
      </span>

    </button>
  );
}

export default MoodCard;