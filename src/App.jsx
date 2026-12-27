// AURA Step 16 — Final QA & Reliability Polish
import { useEffect, useRef, useState } from "react";
import {
  Home,
  Search as SearchIcon,
  Library,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  ArrowLeft,
  Maximize2,
  Music2,
  Bell,
  Settings,
  User,
  ChevronDown,
  X,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Check,
  Plus,
  Trash2,
  ListPlus,
  ListMusic,
  Clock3,
  Sun,
  Moon,
} from "lucide-react";

import { songs, recentlyPlayed, playlists } from "./data/musicData";
import { synthEngine, songSeedKey } from "./audio/synthEngine";

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be unavailable or full; keep the app usable.
  }
}

function getInitialTheme() {
  try {
    const savedTheme = localStorage.getItem("aura-theme");
    return savedTheme === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function MusicBars() {
  return (
    <div className="flex items-end gap-1 h-5">
      <span className="music-bar w-1 rounded-full bg-purple-400" />
      <span className="music-bar w-1 rounded-full bg-purple-400" />
      <span className="music-bar w-1 rounded-full bg-purple-400" />
      <span className="music-bar w-1 rounded-full bg-purple-400" />
    </div>
  );
}

function SongCard({
  song,
  onPlay,
  onLike,
  liked,
  isCurrent,
  isPlaying,
}) {
  return (
    <div className="group min-w-[170px] w-[170px] sm:min-w-[190px] sm:w-[190px]">
      <div className="relative aspect-square rounded-2xl overflow-hidden glass">
        <img
          src={song.image}
          alt={song.title}
          className="w-full h-full object-cover transition duration-500 group-hover:scale-110"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        <button
          onClick={() => onPlay(song)}
          className="absolute bottom-3 right-3 w-11 h-11 rounded-full bg-white text-black flex items-center justify-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:scale-105"
        >
          {isCurrent && isPlaying ? (
            <Pause size={18} fill="currentColor" />
          ) : (
            <Play size={18} fill="currentColor" />
          )}
        </button>

        {isCurrent && isPlaying && (
          <div className="absolute top-3 left-3 px-2 py-1 rounded-full bg-black/60 backdrop-blur-md">
            <MusicBars />
          </div>
        )}

        <button
          onClick={() => onLike(song)}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
        >
          <Heart
            size={15}
            className={liked ? "text-purple-400" : "text-white"}
            fill={liked ? "currentColor" : "none"}
          />
        </button>
      </div>

      <div className="mt-3">
        <p className="font-semibold text-sm truncate">{song.title}</p>
        <p className="text-gray-500 text-xs mt-1 truncate">
          {song.artist}
        </p>
      </div>

      <style>{`
        @keyframes auraReveal {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </div>
  );
}

function Toast({ toast, onClose }) {
  if (!toast) return null;

  return (
    <div className="fixed left-1/2 bottom-24 sm:bottom-8 -translate-x-1/2 z-[100] animate-[auraToast_0.3s_ease-out]">
      <div className="glass rounded-full border border-white/10 shadow-2xl px-4 py-3 flex items-center gap-3 min-w-[220px] max-w-[calc(100vw-32px)]">
        <div className="w-7 h-7 rounded-full bg-purple-500/15 text-purple-300 flex items-center justify-center shrink-0">
          <Check size={15} />
        </div>
        <p className="text-sm font-medium truncate flex-1">{toast}</p>
        <button onClick={onClose} className="text-gray-500 hover:text-white transition" aria-label="Close notification">
          <X size={15} />
        </button>
      </div>
    </div>
  );
}

function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState(() => {
    const saved = readStorage("aura-recent-searches", []);
    return Array.isArray(saved) ? saved : [];
  });
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [currentSong, setCurrentSong] = useState(songs[0]);
  const [isPlaying, setIsPlaying] = useState(false);

  // ================= LOCAL STORAGE =================

  const [likedSongs, setLikedSongs] = useState(() => {
    const saved = readStorage("aura-liked-songs", []);
    return Array.isArray(saved) ? saved : [];
  });

  const [recentSongs, setRecentSongs] = useState(() => {
    const saved = readStorage("aura-recent-songs", recentlyPlayed);
    return Array.isArray(saved) ? saved : recentlyPlayed;
  });

  const [currentTime, setCurrentTime] = useState(0);
  const [isNowPlayingOpen, setIsNowPlayingOpen] = useState(false);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [customPlaylists, setCustomPlaylists] = useState(() => {
    const saved = readStorage("aura-custom-playlists", []);
    return Array.isArray(saved) ? saved : [];
  });
  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);
  const [playlistName, setPlaylistName] = useState("");
  const [playlistDescription, setPlaylistDescription] = useState("");
  const [isAddSongOpen, setIsAddSongOpen] = useState(false);

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Welcome to AURA",
      text: "Your music journey starts here.",
    },
    {
      id: 2,
      title: "New playlist",
      text: "Late Night Vibes is ready for you.",
    },
  ]);

  const [volume, setVolume] = useState(() => {
    const saved = Number(readStorage("aura-volume", 70));
    return Number.isFinite(saved) ? Math.min(100, Math.max(0, saved)) : 70;
  });
  const [isMuted, setIsMuted] = useState(false);
  const [previousVolume, setPreviousVolume] = useState(70);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [toast, setToast] = useState("");

  const duration = 210;

  const handleTrackEndedRef = useRef(() => {});

  const toastTimerRef = useRef(0);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast("");
    }, 2200);
  };

  // ================= SAVE LIKES =================

  useEffect(() => {
    writeStorage("aura-liked-songs", likedSongs);
  }, [likedSongs]);

  // ================= SAVE RECENT SONGS =================

  useEffect(() => {
    writeStorage("aura-recent-songs", recentSongs);
  }, [recentSongs]);

  useEffect(() => {
    try {
      localStorage.setItem("aura-volume", String(volume));
    } catch {
      // Ignore storage failures.
    }
  }, [volume]);

  useEffect(() => {
    writeStorage("aura-recent-searches", recentSearches);
  }, [recentSearches]);

  // ================= SAVE CUSTOM PLAYLISTS =================

  useEffect(() => {
    writeStorage("aura-custom-playlists", customPlaylists);
  }, [customPlaylists]);

  useEffect(() => {
    try {
      localStorage.setItem("aura-theme", theme);
    } catch {
      // Ignore storage failures.
    }
  }, [theme]);

  // ================= AUDIO ENGINE =================

  useEffect(() => {
    synthEngine.applyVolume(volume / 100);
  }, [volume]);

  useEffect(() => {
    if (!isPlaying) return;

    synthEngine.play(
      currentTime,
      songSeedKey(currentSong),
      duration,
      () => handleTrackEndedRef.current()
    );

    return () => {
      synthEngine.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, currentSong.id]);

  // ================= PROGRESS TIMELINE =================

  useEffect(() => {
    if (!isPlaying) return;

    let frame;
    let lastReported = 0;

    const tick = () => {
      const played = Math.min(synthEngine.playedSeconds(), duration);

      if (Math.abs(played - lastReported) >= 0.25) {
        lastReported = played;
        setCurrentTime(played);
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [isPlaying, currentSong.id]);

  // ================= PLAY SONG =================

  const playSong = (song) => {
    if (currentSong.id === song.id) {
      setIsPlaying((previous) => !previous);
      return;
    }

    setCurrentSong(song);
    setCurrentTime(0);
    setIsPlaying(true);

    setRecentSongs((previous) => {
      const filtered = previous.filter(
        (item) => item.id !== song.id
      );

      return [song, ...filtered].slice(0, 6);
    });
  };

  // ================= LIKE =================

  const toggleLike = (song) => {
    const exists = likedSongs.some((item) => item.id === song.id);

    setLikedSongs((previous) => {
      if (exists) {
        return previous.filter((item) => item.id !== song.id);
      }

      return [...previous, song];
    });

    showToast(exists ? "Removed from Liked Songs" : "Added to Liked Songs");
  };

  const isLiked = (song) =>
    likedSongs.some((item) => item.id === song.id);

  const playLikedSongs = () => {
    if (!likedSongs.length) return;

    setSelectedPlaylist(null);
    setCurrentSong(likedSongs[0]);
    setCurrentTime(0);
    setIsPlaying(true);
    showToast(`Playing ${likedSongs.length} liked ${likedSongs.length === 1 ? "song" : "songs"}`);
  };

  const clearLikedSongs = () => {
    if (!likedSongs.length) return;
    setLikedSongs([]);
    showToast("Liked songs cleared");
  };

  const clearRecentSongs = () => {
    if (!recentSongs.length) return;
    setRecentSongs([]);
    showToast("Recently played cleared");
  };

  // ================= PLAYBACK QUEUE =================

  const getPlaylistSongs = (playlist) => {
    return playlist.songIds
      .map((id) =>
        songs.find((song) => song.id === id)
      )
      .filter(Boolean);
  };

  const getPlaybackQueue = () => {
    if (selectedPlaylist) {
      const playlistSongs = getPlaylistSongs(selectedPlaylist);
      if (playlistSongs.length > 0) return playlistSongs;
    }

    return songs;
  };

  const playNextSong = () => {
    const queue = getPlaybackQueue();

    if (!queue.length) return;

    if (isShuffle && queue.length > 1) {
      const choices = queue.filter(
        (song) => song.id !== currentSong.id
      );
      const randomSong =
        choices[Math.floor(Math.random() * choices.length)];
      playSong(randomSong);
      return;
    }

    const currentIndex = queue.findIndex(
      (song) => song.id === currentSong.id
    );
    const nextIndex =
      currentIndex === -1
        ? 0
        : (currentIndex + 1) % queue.length;

    playSong(queue[nextIndex]);
  };

  const handleTrackEnded = () => {
    if (isRepeat) {
      setCurrentTime(0);
      synthEngine.seekTo(0);
      return;
    }

    playNextSong();
  };

  useEffect(() => {
    handleTrackEndedRef.current = handleTrackEnded;
  });

  const playPreviousSong = () => {
    if (currentTime > 5) {
      setCurrentTime(0);
      synthEngine.seekTo(0);
      return;
    }

    const queue = getPlaybackQueue();
    if (!queue.length) return;

    const currentIndex = queue.findIndex(
      (song) => song.id === currentSong.id
    );
    const previousIndex =
      currentIndex === -1
        ? 0
        : (currentIndex - 1 + queue.length) % queue.length;

    playSong(queue[previousIndex]);
  };

  const toggleMute = () => {
    if (isMuted) {
      setVolume(previousVolume || 70);
      setIsMuted(false);
      showToast("Sound on");
      return;
    }

    setPreviousVolume(volume || 70);
    setVolume(0);
    setIsMuted(true);
    showToast("Muted");
  };

  const changeVolume = (value) => {
    const parsedVolume = Number(value);
    const nextVolume = Number.isFinite(parsedVolume)
      ? Math.min(100, Math.max(0, parsedVolume))
      : 0;
    setVolume(nextVolume);

    if (nextVolume > 0) {
      setPreviousVolume(nextVolume);
      setIsMuted(false);
    } else {
      setIsMuted(true);
    }
  };

  const allPlaylists = [...playlists, ...customPlaylists];

  // ================= PLAYLIST MANAGEMENT =================

  const createPlaylist = () => {
    const name = playlistName.trim();
    if (!name) return;

    const newPlaylist = {
      id: `custom-${window.Date.now()}`,
      title: name,
      description: playlistDescription.trim() || "A playlist made for you.",
      image: songs[0]?.image,
      songIds: [],
      custom: true,
    };

    setCustomPlaylists((previous) => [...previous, newPlaylist]);
    setPlaylistName("");
    setPlaylistDescription("");
    setIsCreatePlaylistOpen(false);
    showToast(`Created “${name}”`);
  };

  const deletePlaylist = (playlist) => {
    setCustomPlaylists((previous) =>
      previous.filter((item) => item.id !== playlist.id)
    );
    if (selectedPlaylist?.id === playlist.id) {
      setSelectedPlaylist(null);
      setCurrentPage("library");
    }
    showToast(`Deleted “${playlist.title}”`);
  };

  const addSongToPlaylist = (playlist, song) => {
    if (!playlist.custom) {
      showToast("Built-in playlists cannot be edited");
      return;
    }

    if (playlist.songIds.includes(song.id)) {
      showToast("Song is already in this playlist");
      return;
    }

    const updated = {
      ...playlist,
      songIds: [...playlist.songIds, song.id],
    };

    setCustomPlaylists((previous) =>
      previous.map((item) =>
        item.id === playlist.id ? updated : item
      )
    );
    setSelectedPlaylist((previous) =>
      previous?.id === playlist.id ? updated : previous
    );
    showToast(`Added “${song.title}”`);
  };

  // ================= NAVIGATION =================

  const goTo = (page) => {
    setCurrentPage(page);
    setSelectedPlaylist(null);

    setIsProfileOpen(false);
    setIsNotificationOpen(false);
    setIsSettingsOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ================= PLAYLIST =================

  const openPlaylist = (playlist) => {
    setSelectedPlaylist(playlist);
    setCurrentPage("playlist");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const playPlaylist = (playlist) => {
    const playlistSongs = getPlaylistSongs(playlist);

    if (playlistSongs.length > 0) {
      setSelectedPlaylist(playlist);
      playSong(playlistSongs[0]);
    }
  };

  // ================= SEARCH =================

  const genres = ["All", ...new Set(songs.map((song) => song.genre))];

  const saveSearch = (value) => {
    const searchValue = value.trim();
    if (!searchValue) return;

    setRecentSearches((previous) => [
      searchValue,
      ...previous.filter(
        (item) => item.toLowerCase() !== searchValue.toLowerCase()
      ),
    ].slice(0, 5));
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    showToast("Recent searches cleared");
  };

  const handleSearchSubmit = () => {
    saveSearch(query);
    setIsSearchFocused(false);
  };

  const handleRecentSearch = (searchValue) => {
    setQuery(searchValue);
    setSelectedGenre("All");
    saveSearch(searchValue);
    setIsSearchFocused(false);
  };

  const filteredSongs = songs.filter((song) => {
    const search = query.toLowerCase().trim();
    const matchesSearch =
      song.title.toLowerCase().includes(search) ||
      song.artist.toLowerCase().includes(search) ||
      song.genre.toLowerCase().includes(search);

    const matchesGenre =
      selectedGenre === "All" || song.genre === selectedGenre;

    return matchesSearch && matchesGenre;
  });

  // ================= PERSONALIZED HOME =================

  const preferencePool = [...likedSongs, ...recentSongs];

  const genreScores = preferencePool.reduce((scores, song) => {
    scores[song.genre] = (scores[song.genre] || 0) + 1;
    return scores;
  }, {});

  const favoriteGenre = Object.entries(genreScores).sort(
    (a, b) => b[1] - a[1]
  )[0]?.[0];

  const recommendedSongs = [...songs]
    .sort((a, b) => {
      const score = (song) =>
        (song.genre === favoriteGenre ? 10 : 0) +
        (likedSongs.some((item) => item.id === song.id) ? 4 : 0) +
        (recentSongs.some((item) => item.id === song.id) ? 2 : 0);

      return score(b) - score(a);
    })
    .slice(0, 5);

  const recommendationLabel = favoriteGenre
    ? `Because you enjoy ${favoriteGenre}`
    : "A little mix picked for you";

  // ================= FORMAT TIME =================

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);

    const remainingSeconds = Math.floor(
      seconds % 60
    );

    return `${minutes}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  // ================= NOTIFICATIONS =================

  const markNotificationsRead = () => {
    setNotifications([]);
  };

  const progressPercent = Math.min(
    100,
    Math.max(0, (currentTime / duration) * 100)
  );

  // ================= UI =================

  return (
    <div
      className="aura-app min-h-screen selection:bg-purple-500/30"
      data-theme={theme}
    >

      {/* ================================================= */}
      {/* DESKTOP SIDEBAR */}
      {/* ================================================= */}

      <aside className="aura-sidebar hidden md:flex fixed left-0 top-0 bottom-0 w-64 border-r border-white/10 backdrop-blur-xl z-40 flex-col">

        <div className="p-7">
          <button
            onClick={() => goTo("home")}
            className="flex items-center gap-3"
            title="Go to AURA Home"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Music2 size={21} />
            </div>

            <div className="text-left">
              <h1 className="font-bold text-xl tracking-wide">
                AURA
              </h1>

              <p className="text-[10px] text-gray-500 tracking-widest">
                MUSIC EXPERIENCE
              </p>
            </div>
          </button>
        </div>

        <nav className="px-4 space-y-2">

          <button
            onClick={() => goTo("home")}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition ${
              currentPage === "home"
                ? "bg-white/10 text-white"
                : "text-gray-500 hover:text-white hover:bg-white/5"
            }`}
          >
            <Home size={19} />
            Home
          </button>

          <button
            onClick={() => goTo("search")}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition ${
              currentPage === "search"
                ? "bg-white/10 text-white"
                : "text-gray-500 hover:text-white hover:bg-white/5"
            }`}
          >
            <SearchIcon size={19} />
            Search
          </button>

          <button
            onClick={() => goTo("library")}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition ${
              currentPage === "library"
                ? "bg-white/10 text-white"
                : "text-gray-500 hover:text-white hover:bg-white/5"
            }`}
          >
            <Library size={19} />
            Your Library
          </button>

        </nav>

        <div className="px-8 mt-10">

          <p className="text-[11px] text-gray-600 uppercase tracking-[0.2em] mb-4">
            Your music
          </p>

          <div className="space-y-3 text-sm text-gray-500">

            <button
              onClick={() => goTo("library")}
              className="hover:text-white transition"
            >
              Liked Songs
            </button>

            <button
              onClick={() => goTo("library")}
              className="hover:text-white transition block"
            >
              Recently Played
            </button>

          </div>
        </div>

        <div className="mt-auto p-5">

          <div className="glass rounded-2xl p-4 aura-glow">

            <p className="text-xs text-gray-500 mb-1">
              Now listening
            </p>

            <p className="font-semibold text-sm truncate">
              {currentSong.title}
            </p>

            <p className="text-xs text-gray-500 truncate mt-1">
              {currentSong.artist}
            </p>

            <div className="mt-4 flex gap-1 items-end">
              <MusicBars />
            </div>

          </div>

        </div>
      </aside>

      {/* ================================================= */}
      {/* MAIN */}
      {/* ================================================= */}

      <main className="md:ml-64 min-h-screen pb-36 sm:pb-32 md:pb-28">

        {/* ================= HEADER ================= */}

        <header className="aura-header sticky top-0 z-30 px-4 sm:px-6 lg:px-8 py-4 backdrop-blur-xl border-b border-white/5">

          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">

            <div>

              <p className="text-xs text-gray-500">
                {currentPage === "home"
                  ? "Welcome back"
                  : currentPage === "search"
                  ? "Discover"
                  : currentPage === "library"
                  ? "Your collection"
                  : "AURA"}
              </p>

              <h2 className="text-lg sm:text-xl font-semibold">

                {currentPage === "home"
                  ? "Good to see you"
                  : currentPage === "search"
                  ? "Find your next vibe"
                  : currentPage === "library"
                  ? "Your Library"
                  : selectedPlaylist?.title ||
                    "Now Playing"}

              </h2>

            </div>

            <div className="flex items-center gap-2 sm:gap-3">

              {/* NOTIFICATION */}

              <div className="relative">

                <button
                  onClick={() => {
                    setIsNotificationOpen(
                      !isNotificationOpen
                    );
                    setIsProfileOpen(false);
                    setIsSettingsOpen(false);
                  }}
                  className="relative w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/10 active:scale-95 transition duration-200"
                >
                  <Bell size={18} />

                  {notifications.length > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-purple-500 rounded-full ring-2 ring-[#0a0a0a]" />
                  )}
                </button>

                {isNotificationOpen && (
                  <div className="absolute right-0 top-12 w-80 glass rounded-2xl border border-white/10 shadow-2xl overflow-hidden">

                    <div className="flex items-center justify-between p-4 border-b border-white/10">

                      <div>
                        <h3 className="font-semibold">
                          Notifications
                        </h3>

                        <p className="text-xs text-gray-500 mt-1">
                          {notifications.length} new updates
                        </p>
                      </div>

                      <button
                        onClick={markNotificationsRead}
                        className="text-xs text-purple-400 hover:text-purple-300"
                      >
                        Mark read
                      </button>

                    </div>

                    {notifications.length > 0 ? (

                      <div className="p-2">

                        {notifications.map(
                          (notification) => (
                            <div
                              key={notification.id}
                              className="p-3 rounded-xl hover:bg-white/5 active:scale-[0.99] transition duration-200"
                            >
                              <p className="text-sm font-medium">
                                {notification.title}
                              </p>

                              <p className="text-xs text-gray-500 mt-1">
                                {notification.text}
                              </p>
                            </div>
                          )
                        )}

                      </div>

                    ) : (

                      <div className="p-8 text-center">

                        <Check
                          size={28}
                          className="mx-auto text-purple-400 mb-3"
                        />

                        <p className="text-sm text-gray-400">
                          You're all caught up.
                        </p>

                      </div>
                    )}

                  </div>
                )}

              </div>

              {/* SETTINGS */}

              <div className="relative">

                <button
                  onClick={() => {
                    setIsSettingsOpen(
                      !isSettingsOpen
                    );
                    setIsProfileOpen(false);
                    setIsNotificationOpen(false);
                  }}
                  className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/10 active:scale-95 transition duration-200"
                >
                  <Settings size={18} />
                </button>

                {isSettingsOpen && (
                  <div className="absolute right-0 top-12 w-72 glass rounded-2xl border border-white/10 shadow-2xl p-4">

                    <div className="flex items-center justify-between mb-5">

                      <div>
                        <h3 className="font-semibold">
                          Settings
                        </h3>

                        <p className="text-xs text-gray-500 mt-1">
                          Customize your experience
                        </p>
                      </div>

                      <button
                        onClick={() =>
                          setIsSettingsOpen(false)
                        }
                        className="text-gray-500 hover:text-white"
                      >
                        <X size={17} />
                      </button>

                    </div>

                    <div>

                      <div className="flex items-center justify-between mb-2">

                        <div className="flex items-center gap-2">
                          <Volume2 size={16} />

                          <span className="text-sm">
                            Volume
                          </span>
                        </div>

                        <span className="text-xs text-gray-500">
                          {volume}%
                        </span>

                      </div>

                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={volume}
                        onChange={(e) =>
                          changeVolume(e.target.value)
                        }
                        className="w-full"
                      />

                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4 mt-4">

                      <div className="flex items-center gap-2 min-w-0">
                        {theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {theme === "dark" ? "Dark mode" : "Light mode"}
                          </p>
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            {theme === "dark" ? "AURA Dark" : "AURA Light"}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={theme === "dark"}
                        aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                        onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
                        className={`aura-theme-toggle ${theme === "dark" ? "is-dark" : "is-light"}`}
                      >
                        <span className="aura-theme-toggle-thumb">
                          {theme === "dark" ? <Moon size={12} /> : <Sun size={12} />}
                        </span>
                      </button>

                    </div>

                  </div>
                )}

              </div>

              {/* PROFILE */}

              <div className="relative">

                <button
                  onClick={() => {
                    setIsProfileOpen(
                      !isProfileOpen
                    );
                    setIsNotificationOpen(false);
                    setIsSettingsOpen(false);
                  }}
                  className="flex items-center gap-2 sm:gap-3 pl-1 pr-2 py-1 rounded-full glass hover:bg-white/10 active:scale-95 transition duration-200"
                >

                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <User size={15} />
                  </div>

                  <span className="hidden sm:block text-sm font-medium">
                    Listener
                  </span>

                  <ChevronDown
                    size={15}
                    className="hidden sm:block text-gray-500"
                  />

                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 top-12 w-56 glass rounded-2xl border border-white/10 shadow-2xl p-2">

                    <div className="px-3 py-3 border-b border-white/10 mb-2">

                      <p className="font-semibold text-sm">
                        Music Listener
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        AURA member
                      </p>

                    </div>

                    <button
                      onClick={() => goTo("library")}
                      className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 active:scale-[0.99] transition duration-200"
                    >
                      Your Library
                    </button>

                    <button
                      onClick={() => {
                        setIsProfileOpen(false);
                        setIsSettingsOpen(true);
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 active:scale-[0.99] transition duration-200"
                    >
                      Settings
                    </button>

                  </div>
                )}

              </div>

            </div>
          </div>
        </header>

        {/* ================= CONTENT ================= */}

        <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto animate-[auraReveal_0.5s_ease-out]">

          {/* ================================================= */}
          {/* HOME */}
          {/* ================================================= */}

          {currentPage === "home" && (
            <>

              <section className="aura-hero relative overflow-hidden rounded-3xl min-h-[380px] flex items-end p-7 sm:p-10 mb-12 glass aura-glow">

                <div className="absolute inset-0">

                  <img
                    src={currentSong.image}
                    alt=""
                    className="w-full h-full object-cover opacity-30"
                  />

                  <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/30" />

                </div>

                <div className="relative max-w-xl">

                  <p className="text-purple-400 text-sm font-medium mb-3">
                    YOUR DAILY SOUNDTRACK
                  </p>

                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] tracking-tight">

                    Feel the music.
                    <br />

                    <span className="text-gray-500">
                      See the vibe.
                    </span>

                  </h1>

                  <p className="text-gray-400 mt-5 max-w-md text-sm sm:text-base">
                    Discover songs that match your mood,
                    your moment, and your energy.
                  </p>

                  <button
                    onClick={() => playSong(songs[0])}
                    className="mt-7 px-6 py-3 rounded-full bg-white text-black font-semibold flex items-center gap-2 hover:scale-105 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-white/10 active:scale-[0.98] transition duration-300"
                  >
                    <Play
                      size={17}
                      fill="currentColor"
                    />
                    Start Listening
                  </button>

                </div>

                <div className="absolute right-10 top-10 hidden lg:block aura-float">
                  <div className="w-56 h-56 rounded-full bg-purple-600/25 blur-3xl aura-pulse group-hover:scale-125 transition duration-700" />
                </div>

              </section>

              {/* RECENT */}

              <section className="mb-12">

                <div className="flex items-center justify-between mb-5">

                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold">
                      Recently Played
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                      Pick up where you left off
                    </p>
                  </div>

                  <button
                    onClick={() => goTo("library")}
                    className="text-sm text-gray-500 hover:text-white"
                  >
                    See all
                  </button>

                </div>

                <div className="flex gap-5 overflow-x-auto pb-4 -mx-1 px-1 snap-x snap-mandatory">

                  {recentSongs.map((song) => (
                    <SongCard
                      key={song.id}
                      song={song}
                      onPlay={playSong}
                      onLike={toggleLike}
                      liked={isLiked(song)}
                      isCurrent={
                        currentSong.id === song.id
                      }
                      isPlaying={isPlaying}
                    />
                  ))}

                </div>

              </section>

              {/* YOUR MIX */}

              <section className="mb-12">

                <div className="flex items-end justify-between mb-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-purple-400 aura-pulse" />
                      <p className="text-xs uppercase tracking-[0.2em] text-purple-400 font-medium">
                        AURA MIX
                      </p>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-bold mt-2">
                      Picked for you
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                      {recommendationLabel}
                    </p>
                  </div>

                  <button
                    onClick={() => goTo("search")}
                    className="text-sm text-gray-500 hover:text-white transition"
                  >
                    Explore
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {recommendedSongs.map((song, index) => (
                    <button
                      key={song.id}
                      onClick={() => playSong(song)}
                      className="group text-left glass rounded-2xl p-3 hover:bg-white/[0.08] transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-500/5 active:scale-[0.99]"
                    >
                      <div className="relative aspect-square rounded-xl overflow-hidden">
                        <img
                          src={song.image}
                          alt={song.title}
                          className="w-full h-full object-cover transition duration-500 group-hover:scale-110"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                          <span className="text-[10px] uppercase tracking-wider text-white/70">
                            Mix {String(index + 1).padStart(2, "0")}
                          </span>

                          <span className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 shadow-lg">
                            {currentSong.id === song.id && isPlaying ? (
                              <Pause size={15} fill="currentColor" />
                            ) : (
                              <Play size={15} fill="currentColor" />
                            )}
                          </span>
                        </div>
                      </div>

                      <p className="font-semibold text-sm truncate mt-3">
                        {song.title}
                      </p>

                      <div className="flex items-center justify-between gap-2 mt-1">
                        <p className="text-xs text-gray-500 truncate">
                          {song.artist}
                        </p>
                        <span className="text-[10px] text-gray-600 shrink-0">
                          {song.genre}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

              </section>

              {/* PLAYLISTS */}

              <section className="mb-12">

                <div className="mb-5">

                  <p className="text-xs uppercase tracking-[0.2em] text-purple-400 font-medium mb-2">CURATED FOR YOUR MOMENT</p>

                  <h2 className="text-xl sm:text-2xl font-bold">
                    Made For You
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    Curated playlists for your mood
                  </p>

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  {allPlaylists.map((playlist) => (
                    <button
                      key={playlist.id}
                      onClick={() =>
                        openPlaylist(playlist)
                      }
                      className="text-left group glass rounded-2xl overflow-hidden hover:bg-white/[0.09] hover:-translate-y-1 hover:shadow-2xl hover:shadow-purple-950/20 transition-all duration-300"
                    >

                      <div className="relative h-48 sm:h-52 overflow-hidden">

                        <img
                          src={playlist.image}
                          alt={playlist.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />

                        <div className="aura-media-copy absolute bottom-5 left-5 right-5">

                          <p className="font-bold text-xl">
                            {playlist.title}
                          </p>

                          <p className="text-sm text-gray-400 mt-1">
                            {playlist.description}
                          </p>

                        </div>

                      </div>

                    </button>
                  ))}

                </div>

              </section>

              {/* MOODS */}

              <section>

                <h2 className="text-xl sm:text-2xl font-bold mb-5">
                  Choose Your Mood
                </h2>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">

                  {[
                    "Chill",
                    "Energy",
                    "Late Night",
                    "Focus",
                  ].map((mood) => (

                    <button
                      key={mood}
                      onClick={() => {
                        setQuery(mood);
                        goTo("search");
                      }}
                      className="group glass rounded-2xl p-6 text-left hover:bg-white/[0.1] hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-950/20 transition-all duration-300"
                    >

                      <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center mb-5 group-hover:scale-110 transition">
                        <Music2 size={18} className="text-purple-300" />
                      </div>

                      <p className="text-lg font-semibold">
                        {mood}
                      </p>

                      <p className="text-xs text-gray-500 mt-2">
                        Explore {mood.toLowerCase()} music
                      </p>

                    </button>

                  ))}

                </div>

              </section>

            </>
          )}

          {/* ================================================= */}
          {/* SEARCH */}
          {/* ================================================= */}

          {currentPage === "search" && (
            <section>

              <div className="relative overflow-hidden rounded-3xl glass p-6 sm:p-8 mb-8 aura-glow">
                <div className="absolute -right-16 -top-20 w-56 h-56 rounded-full bg-purple-600/10 blur-3xl" />
                <div className="relative">
                  <div className="flex items-center gap-2 text-purple-400 text-sm font-medium mb-3">
                    <SearchIcon size={16} />
                    DISCOVER YOUR SOUND
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-bold">
                    Search the AURA library.
                  </h1>
                  <p className="text-sm sm:text-base text-gray-500 mt-2 max-w-xl">
                    Find songs by title, artist, or genre and explore a vibe that fits the moment.
                  </p>

                  <div className="relative max-w-3xl mt-6">
                    <SearchIcon
                      size={20}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onFocus={() => setIsSearchFocused(true)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSearchSubmit();
                      }}
                      placeholder="Search songs, artists, genres..."
                      autoFocus
                      className="w-full glass rounded-2xl py-4 pl-12 pr-12 outline-none placeholder:text-gray-600 focus:border-purple-500/40"
                    />

                    {query && (
                      <button
                        onClick={() => setQuery("")}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition"
                        aria-label="Clear search"
                      >
                        <X size={18} />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* SEARCH HISTORY */}
              {!query && recentSearches.length > 0 && (
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold">Recent searches</h2>
                      <span className="text-xs text-gray-600">{recentSearches.length}</span>
                    </div>
                    <button
                      onClick={clearRecentSearches}
                      className="text-xs text-gray-500 hover:text-white transition"
                    >
                      Clear all
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((searchValue) => (
                      <button
                        key={searchValue}
                        onClick={() => handleRecentSearch(searchValue)}
                        className="glass rounded-full px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/10 active:scale-95 transition duration-200 flex items-center gap-2"
                      >
                        <SearchIcon size={14} />
                        {searchValue}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* GENRE FILTERS */}
              <div className="mb-9">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-semibold">Browse by mood</h2>
                    <p className="text-xs text-gray-600 mt-1">Filter the library instantly</p>
                  </div>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {genres.map((genre) => (
                    <button
                      key={genre}
                      onClick={() => setSelectedGenre(genre)}
                      className={`shrink-0 px-4 py-2 rounded-full text-sm transition border ${
                        selectedGenre === genre
                          ? "bg-white text-black border-white"
                          : "glass text-gray-400 border-white/5 hover:text-white hover:bg-white/10"
                      }`}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              </div>

              {/* RESULTS */}
              {filteredSongs.length > 0 ? (
                <div>
                  <div className="flex items-end justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold">
                        {query
                          ? `Results for "${query}"`
                          : selectedGenre === "All"
                          ? "All Songs"
                          : `${selectedGenre} picks`}
                      </h2>
                      <p className="text-sm text-gray-500 mt-1">
                        {filteredSongs.length} {filteredSongs.length === 1 ? "song" : "songs"} found
                      </p>
                    </div>

                    {(query || selectedGenre !== "All") && (
                      <button
                        onClick={() => {
                          setQuery("");
                          setSelectedGenre("All");
                        }}
                        className="text-xs text-gray-500 hover:text-white transition"
                      >
                        Reset filters
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {filteredSongs.map((song, index) => (
                      <div key={song.id} className="relative">
                        <div className="absolute left-3 top-3 z-10 px-2 py-1 rounded-full bg-black/55 backdrop-blur-md text-[10px] text-gray-300 opacity-0 group-hover:opacity-100 transition pointer-events-none">
                          #{String(index + 1).padStart(2, "0")}
                        </div>
                        <SongCard
                          song={song}
                          onPlay={playSong}
                          onLike={toggleLike}
                          liked={isLiked(song)}
                          isCurrent={currentSong.id === song.id}
                          isPlaying={isPlaying}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="py-20 text-center glass rounded-3xl border border-white/5">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-5">
                    <SearchIcon size={28} className="text-gray-600" />
                  </div>

                  <h2 className="text-lg font-semibold">
                    No music found
                  </h2>

                  <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto">
                    We couldn't find anything matching your search. Try another song, artist, or genre.
                  </p>

                  <button
                    onClick={() => {
                      setQuery("");
                      setSelectedGenre("All");
                    }}
                    className="mt-5 px-5 py-2.5 rounded-full bg-white text-black text-sm font-semibold hover:scale-105 transition"
                  >
                    Explore all songs
                  </button>
                </div>
              )}

              {isSearchFocused && !query && recentSearches.length > 0 && (
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setIsSearchFocused(false)}
                />
              )}

            </section>
          )}

          {/* ================================================= */}
          {/* LIBRARY */}
          {/* ================================================= */}

          {currentPage === "library" && (
            <section>

              <div className="mb-10">

                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
                  <div>
                    <p className="text-xs text-purple-400 uppercase tracking-[0.2em] mb-2">
                      Your collection
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-bold">
                      Your Library
                    </h1>
                    <p className="text-gray-500 mt-2">
                      Everything you love, all in one place.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    <div className="glass rounded-2xl px-4 py-3 min-w-[88px]">
                      <p className="text-lg font-bold">{likedSongs.length}</p>
                      <p className="text-[11px] text-gray-500 mt-1">Liked</p>
                    </div>
                    <div className="glass rounded-2xl px-4 py-3 min-w-[88px]">
                      <p className="text-lg font-bold">{recentSongs.length}</p>
                      <p className="text-[11px] text-gray-500 mt-1">Recent</p>
                    </div>
                    <div className="glass rounded-2xl px-4 py-3 min-w-[88px]">
                      <p className="text-lg font-bold">{allPlaylists.length}</p>
                      <p className="text-[11px] text-gray-500 mt-1">Playlists</p>
                    </div>
                  </div>
                </div>

              </div>

              {/* LIKED SONGS */}

              <div className="mb-12">

                <div className="flex items-center justify-between mb-5">

                  <div>
                    <h2 className="text-xl font-bold">
                      Liked Songs
                    </h2>

                    <p className="text-xs text-gray-600 mt-1">
                      {likedSongs.length}{" "}
                      {likedSongs.length === 1
                        ? "song"
                        : "songs"}{" "}
                      saved
                    </p>
                  </div>

                  {likedSongs.length > 0 && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={playLikedSongs}
                        className="flex items-center gap-2 px-4 py-2 rounded-full bg-white text-black text-xs sm:text-sm font-semibold hover:scale-105 transition"
                      >
                        <Play size={14} fill="currentColor" />
                        Play all
                      </button>
                      <button
                        onClick={clearLikedSongs}
                        className="px-3 py-2 rounded-full glass text-xs text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition"
                      >
                        Clear
                      </button>
                    </div>
                  )}

                </div>

                {likedSongs.length > 0 ? (

                  <div className="flex gap-5 overflow-x-auto pb-3">

                    {likedSongs.map((song) => (
                      <SongCard
                        key={song.id}
                        song={song}
                        onPlay={playSong}
                        onLike={toggleLike}
                        liked={true}
                        isCurrent={
                          currentSong.id === song.id
                        }
                        isPlaying={isPlaying}
                      />
                    ))}

                  </div>

                ) : (

                  <div className="glass rounded-2xl p-8 text-center">

                    <Heart
                      size={30}
                      className="mx-auto text-gray-600 mb-3"
                    />

                    <p className="text-gray-400">
                      Your liked songs will appear here.
                    </p>

                    <p className="text-xs text-gray-600 mt-2">
                      Tap the heart on any song to save it.
                    </p>

                  </div>

                )}

              </div>

              {/* RECENT */}

              <div className="mb-12">

                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl glass flex items-center justify-center">
                      <Clock3 size={17} className="text-purple-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">Recently Played</h2>
                      <p className="text-xs text-gray-600 mt-1">Your latest listening activity</p>
                    </div>
                  </div>
                  {recentSongs.length > 0 && (
                    <button
                      onClick={clearRecentSongs}
                      className="text-xs text-gray-500 hover:text-red-400 transition"
                    >
                      Clear history
                    </button>
                  )}
                </div>

                {recentSongs.length > 0 ? (

                  <div className="flex gap-5 overflow-x-auto pb-3">

                    {recentSongs.map((song) => (
                      <SongCard
                        key={song.id}
                        song={song}
                        onPlay={playSong}
                        onLike={toggleLike}
                        liked={isLiked(song)}
                        isCurrent={
                          currentSong.id === song.id
                        }
                        isPlaying={isPlaying}
                      />
                    ))}

                  </div>

                ) : (

                  <div className="glass rounded-2xl p-8 text-center text-gray-500">
                    No recently played songs yet.
                  </div>

                )}

              </div>

              {/* LIBRARY TIP */}

              <div className="glass rounded-2xl p-5 mb-12 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                  <ListMusic size={20} className="text-purple-400" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm">Build your perfect listening space</p>
                  <p className="text-xs text-gray-500 mt-1">Save favorites, revisit your history, and organize songs into custom playlists.</p>
                </div>
                <button
                  onClick={() => setIsCreatePlaylistOpen(true)}
                  className="px-4 py-2 rounded-full bg-white text-black text-xs font-semibold hover:scale-105 transition"
                >
                  Create playlist
                </button>
              </div>

              {/* PLAYLISTS */}

              <div>

                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-xl font-bold">
                    Playlists
                  </h2>
                  <button
                    onClick={() => setIsCreatePlaylistOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-gray-300 hover:text-white hover:bg-white/10 active:scale-95 transition duration-200"
                  >
                    <Plus size={16} />
                    Create playlist
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  {allPlaylists.map((playlist) => (
                    <button
                      key={playlist.id}
                      onClick={() =>
                        openPlaylist(playlist)
                      }
                      className="glass rounded-2xl p-4 flex items-center gap-4 text-left hover:bg-white/10 active:scale-95 transition duration-200"
                    >

                      <img
                        src={playlist.image}
                        alt={playlist.title}
                        className="w-20 h-20 rounded-xl object-cover"
                      />

                      <div>

                        <p className="font-semibold">
                          {playlist.title}
                        </p>

                        <p className="text-sm text-gray-500 mt-1">
                          {playlist.description}
                        </p>

                        <div className="flex items-center gap-2 mt-3">
                          <p className="text-xs text-purple-400">
                            {playlist.songIds.length} songs
                          </p>
                          {playlist.custom && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300">
                              Your playlist
                            </span>
                          )}
                        </div>

                      </div>

                    </button>
                  ))}

                </div>

              </div>

            </section>
          )}

          {/* ================================================= */}
          {/* PLAYLIST */}
          {/* ================================================= */}

          {currentPage === "playlist" &&
            selectedPlaylist && (
              <section>

                <button
                  onClick={() => goTo("home")}
                  className="flex items-center gap-2 text-sm text-gray-500 hover:text-white mb-7"
                >
                  <ArrowLeft size={17} />
                  Back
                </button>

                <div className="glass rounded-3xl overflow-hidden mb-8">

                  <div className="relative h-64 sm:h-80">

                    <img
                      src={selectedPlaylist.image}
                      alt={selectedPlaylist.title}
                      className="w-full h-full object-cover"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

                    <div className="absolute bottom-7 left-7">

                      <p className="text-purple-400 text-sm font-medium mb-2">
                        PLAYLIST
                      </p>

                      <h1 className="text-3xl sm:text-5xl font-bold">
                        {selectedPlaylist.title}
                      </h1>

                      <p className="text-gray-400 mt-2">
                        {selectedPlaylist.description}
                      </p>

                    </div>

                  </div>

                  <div className="p-5">

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        onClick={() => playPlaylist(selectedPlaylist)}
                        disabled={getPlaylistSongs(selectedPlaylist).length === 0}
                        className="px-6 py-3 rounded-full bg-white text-black font-semibold flex items-center gap-2 hover:scale-105 transition disabled:opacity-40 disabled:hover:scale-100"
                      >
                        <Play size={17} fill="currentColor" />
                        Play Playlist
                      </button>

                      {selectedPlaylist.custom && (
                        <>
                          <button
                            onClick={() => setIsAddSongOpen(true)}
                            className="px-5 py-3 rounded-full glass font-medium flex items-center gap-2 text-sm hover:bg-white/10 active:scale-95 transition duration-200"
                          >
                            <ListPlus size={17} />
                            Add Songs
                          </button>
                          <button
                            onClick={() => deletePlaylist(selectedPlaylist)}
                            className="w-11 h-11 rounded-full glass flex items-center justify-center text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition"
                            aria-label="Delete playlist"
                          >
                            <Trash2 size={17} />
                          </button>
                        </>
                      )}
                    </div>

                  </div>

                </div>

                <div className="space-y-2">

                  {getPlaylistSongs(
                    selectedPlaylist
                  ).map((song, index) => (

                    <div
                      key={song.id}
                      className={`group flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 active:scale-[0.99] transition duration-200 ${
                        currentSong.id === song.id
                          ? "bg-white/5"
                          : ""
                      }`}
                    >

                      <span className="w-6 text-center text-sm text-gray-600">

                        {currentSong.id === song.id &&
                        isPlaying ? (
                          <MusicBars />
                        ) : (
                          index + 1
                        )}

                      </span>

                      <img
                        src={song.image}
                        alt={song.title}
                        className="w-12 h-12 rounded-lg object-cover"
                      />

                      <button
                        onClick={() =>
                          playSong(song)
                        }
                        className="flex-1 text-left min-w-0"
                      >

                        <p className="font-medium truncate">
                          {song.title}
                        </p>

                        <p className="text-xs text-gray-500 mt-1 truncate">
                          {song.artist}
                        </p>

                      </button>

                      <button
                        onClick={() =>
                          toggleLike(song)
                        }
                        className="p-2"
                      >

                        <Heart
                          size={17}
                          className={
                            isLiked(song)
                              ? "text-purple-400"
                              : "text-gray-600"
                          }
                          fill={
                            isLiked(song)
                              ? "currentColor"
                              : "none"
                          }
                        />

                      </button>

                    </div>

                  ))}

                </div>

              </section>
            )}

          {/* ================================================= */}
          {/* NOW PLAYING */}
          {/* ================================================= */}

          {currentPage === "nowplaying" && (
            <section className="max-w-4xl mx-auto py-5 sm:py-10">

              <button
                onClick={() => goTo("home")}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-white mb-8"
              >
                <ArrowLeft size={17} />
                Back
              </button>

              <div className="grid lg:grid-cols-2 gap-10 items-center">

                <div className="relative">

                  <div className="absolute inset-0 bg-purple-600/20 blur-3xl rounded-full" />

                  <img
                    src={currentSong.image}
                    alt={currentSong.title}
                    className="relative w-full aspect-square object-cover rounded-3xl shadow-2xl"
                  />

                </div>

                <div>

                  <p className="text-purple-400 text-sm mb-3">
                    NOW PLAYING
                  </p>

                  <h1 className="text-4xl sm:text-5xl font-bold">
                    {currentSong.title}
                  </h1>

                  <p className="text-gray-500 text-lg mt-2">
                    {currentSong.artist}
                  </p>

                  <div className="mt-10">

                    <div className="relative">
                      <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 rounded-full bg-white/10 pointer-events-none">
                        <div
                          className="h-full rounded-full bg-purple-500"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                      <input
                        type="range"
                        min="0"
                        max={duration}
                        value={currentTime}
                        onChange={(e) => {
                          const next = Number(e.target.value);
                          setCurrentTime(next);
                          synthEngine.seekTo(next);
                        }}
                        className="relative w-full"
                      />
                    </div>

                    <div className="flex justify-between text-xs text-gray-600 mt-2">

                      <span>
                        {formatTime(currentTime)}
                      </span>

                      <span>
                        {formatTime(duration)}
                      </span>

                    </div>

                  </div>

                  <div className="flex items-center justify-center gap-5 mt-8">

                    <button
                      onClick={() => {
                        setIsShuffle((value) => {
                          const next = !value;
                          showToast(next ? "Shuffle on" : "Shuffle off");
                          return next;
                        });
                      }}
                      className={`p-2 rounded-full transition ${
                        isShuffle
                          ? "text-purple-400 bg-purple-500/10"
                          : "text-gray-500 hover:text-white"
                      }`}
                      title="Shuffle"
                    >
                      <Shuffle size={18} />
                    </button>

                    <button
                      onClick={playPreviousSong}
                      className="text-gray-400 hover:text-white transition"
                      title="Previous"
                    >
                      <SkipBack
                        size={25}
                        fill="currentColor"
                      />
                    </button>

                    <button
                      onClick={() =>
                        setIsPlaying(!isPlaying)
                      }
                      className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition"
                    >
                      {isPlaying ? (
                        <Pause
                          size={24}
                          fill="currentColor"
                        />
                      ) : (
                        <Play
                          size={24}
                          fill="currentColor"
                        />
                      )}
                    </button>

                    <button
                      onClick={playNextSong}
                      className="text-gray-400 hover:text-white transition"
                      title="Next"
                    >
                      <SkipForward
                        size={25}
                        fill="currentColor"
                      />
                    </button>

                    <button
                      onClick={() => {
                        setIsRepeat((value) => {
                          const next = !value;
                          showToast(next ? "Repeat on" : "Repeat off");
                          return next;
                        });
                      }}
                      className={`p-2 rounded-full transition ${
                        isRepeat
                          ? "text-purple-400 bg-purple-500/10"
                          : "text-gray-500 hover:text-white"
                      }`}
                      title="Repeat"
                    >
                      <Repeat size={18} />
                    </button>

                  </div>

                  <div className="flex items-center gap-3 max-w-xs mx-auto mt-7">
                    <button
                      onClick={toggleMute}
                      className="text-gray-500 hover:text-white transition"
                      title={isMuted ? "Unmute" : "Mute"}
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX size={18} />
                      ) : (
                        <Volume2 size={18} />
                      )}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={volume}
                      onChange={(e) => changeVolume(e.target.value)}
                      className="flex-1"
                    />
                    <span className="text-xs text-gray-600 w-8 text-right">
                      {volume}%
                    </span>
                  </div>

                  <div className="flex justify-center mt-8">

                    <button
                      onClick={() =>
                        toggleLike(currentSong)
                      }
                      className="flex items-center gap-2 text-sm text-gray-500 hover:text-white"
                    >

                      <Heart
                        size={18}
                        fill={
                          isLiked(currentSong)
                            ? "currentColor"
                            : "none"
                        }
                        className={
                          isLiked(currentSong)
                            ? "text-purple-400"
                            : ""
                        }
                      />

                      {isLiked(currentSong)
                        ? "Liked"
                        : "Add to liked songs"}

                    </button>

                  </div>

                </div>

              </div>

            </section>
          )}

        </div>
      </main>

      {isCreatePlaylistOpen && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md glass rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-purple-400">Create</p>
                <h2 className="text-2xl font-bold mt-1">New playlist</h2>
              </div>
              <button onClick={() => setIsCreatePlaylistOpen(false)} className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <input
                value={playlistName}
                onChange={(event) => setPlaylistName(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && createPlaylist()}
                placeholder="Playlist name"
                autoFocus
                className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-purple-500/50 transition placeholder:text-gray-600"
              />
              <input
                value={playlistDescription}
                onChange={(event) => setPlaylistDescription(event.target.value)}
                placeholder="Description (optional)"
                className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-purple-500/50 transition placeholder:text-gray-600"
              />
              <button
                onClick={createPlaylist}
                disabled={!playlistName.trim()}
                className="w-full py-3 rounded-2xl bg-white text-black font-semibold disabled:opacity-40 transition"
              >
                Create Playlist
              </button>
            </div>
          </div>
        </div>
      )}

      {isAddSongOpen && selectedPlaylist?.custom && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-[80vh] glass rounded-3xl p-6 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-xs text-purple-400">ADD TO PLAYLIST</p>
                <h2 className="text-xl font-bold mt-1">{selectedPlaylist.title}</h2>
              </div>
              <button onClick={() => setIsAddSongOpen(false)} className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center">
                <X size={18} />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2 pr-1">
              {songs.map((song) => {
                const alreadyAdded = selectedPlaylist.songIds.includes(song.id);
                return (
                  <button
                    key={song.id}
                    onClick={() => !alreadyAdded && addSongToPlaylist(selectedPlaylist, song)}
                    disabled={alreadyAdded}
                    className="w-full flex items-center gap-3 p-2.5 rounded-2xl text-left hover:bg-white/5 active:scale-[0.99] transition duration-200 disabled:opacity-50"
                  >
                    <img src={song.image} alt={song.title} className="w-11 h-11 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{song.title}</p>
                      <p className="text-xs text-gray-500 truncate">{song.artist}</p>
                    </div>
                    {alreadyAdded ? <Check size={17} className="text-purple-400" /> : <Plus size={17} className="text-gray-500" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* MOBILE NAV */}
      {/* ================================================= */}

      <nav className="aura-mobile-nav md:hidden fixed bottom-0 left-0 right-0 z-50 backdrop-blur-xl border-t border-white/10 px-3 sm:px-5 pt-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))]">

        <div className="flex items-center justify-around max-w-md mx-auto">

          <button
            onClick={() => goTo("home")}
            className={`flex flex-col items-center gap-1 text-xs ${
              currentPage === "home"
                ? "text-white"
                : "text-gray-600"
            }`}
          >
            <Home size={20} />
            Home
          </button>

          <button
            onClick={() => goTo("search")}
            className={`flex flex-col items-center gap-1 text-xs ${
              currentPage === "search"
                ? "text-white"
                : "text-gray-600"
            }`}
          >
            <SearchIcon size={20} />
            Search
          </button>

          <button
            onClick={() => goTo("liked")}
            className={`flex flex-col items-center gap-1 text-xs ${
              currentPage === "liked"
                ? "text-white"
                : "text-gray-600"
            }`}
          >
            <Heart size={20} fill={currentPage === "liked" ? "currentColor" : "none"} />
            Liked
          </button>

        </div>

      </nav>

      {/* ================================================= */}
      {/* MINI PLAYER */}
      {/* ================================================= */}

      <div className="fixed bottom-[4.35rem] sm:bottom-[4.5rem] md:bottom-0 md:left-64 left-0 right-0 z-40 px-1.5 sm:px-4 pb-1.5 sm:pb-2 md:pb-3">
        <div className="relative glass rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 hover:shadow-purple-500/10">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-white/5">
            <div
              className="h-full bg-purple-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="px-2.5 sm:px-4 py-2 sm:py-2.5 flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={() => setIsNowPlayingOpen(true)}
              className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shrink-0 group"
            >
              <img
                src={currentSong.image}
                alt={currentSong.title}
                className="w-full h-full object-cover transition duration-300 group-hover:scale-110"
              />
              {isPlaying && (
                <div className="absolute inset-0 bg-black/30 flex items-end justify-center pb-1">
                  <MusicBars />
                </div>
              )}
            </button>

            <button
              onClick={() => setIsNowPlayingOpen(true)}
              className="flex-1 min-w-0 text-left"
            >
              <p className="text-sm font-semibold truncate">
                {currentSong.title}
              </p>
              <p className="text-xs text-gray-500 truncate mt-0.5">
                {currentSong.artist}
              </p>
            </button>

            <button
              onClick={() => toggleLike(currentSong)}
              className="hidden sm:flex w-9 h-9 items-center justify-center text-gray-500 hover:text-white transition"
              title="Like"
            >
              <Heart
                size={17}
                fill={isLiked(currentSong) ? "currentColor" : "none"}
                className={isLiked(currentSong) ? "text-purple-400" : ""}
              />
            </button>

            <button
              onClick={playPreviousSong}
              className="hidden sm:flex w-9 h-9 items-center justify-center text-gray-400 hover:text-white transition"
              title="Previous"
            >
              <SkipBack size={18} fill="currentColor" />
            </button>

            <button
              onClick={() => setIsPlaying((value) => !value)}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition shrink-0"
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <Pause size={17} fill="currentColor" />
              ) : (
                <Play size={17} fill="currentColor" />
              )}
            </button>

            <button
              onClick={playNextSong}
              className="hidden sm:flex w-9 h-9 items-center justify-center text-gray-400 hover:text-white transition"
              title="Next"
            >
              <SkipForward size={18} fill="currentColor" />
            </button>

            <button
              onClick={() => setIsNowPlayingOpen(true)}
              className="hidden sm:flex w-9 h-9 items-center justify-center text-gray-500 hover:text-white transition"
              title="Open player"
            >
              <Maximize2 size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* ================================================= */}
      {/* FULL NOW PLAYING */}
      {/* ================================================= */}

      {isNowPlayingOpen && (
        <div className="aura-dark-surface fixed inset-0 z-[100] overflow-y-auto bg-black/95 backdrop-blur-2xl">
          <div
            className="fixed inset-0 opacity-20 bg-cover bg-center blur-3xl scale-110"
            style={{ backgroundImage: `url(${currentSong.image})` }}
          />
          <div className="absolute inset-0 bg-black/75" />

          <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-8">
            <button
              onClick={() => setIsNowPlayingOpen(false)}
              className="absolute top-4 right-4 sm:top-7 sm:right-7 w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/10 active:scale-95 transition duration-200 z-10"
              title="Close player"
            >
              <X size={20} />
            </button>

            <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8 lg:gap-14 items-center">
              <div className="w-full max-w-lg mx-auto">
                <div className="text-center mb-5">
                  <p className="text-[10px] sm:text-xs tracking-[0.35em] text-purple-400">
                    AURA • NOW PLAYING
                  </p>
                </div>

                <div className="relative group">
                  <div className="absolute -inset-5 bg-purple-600/20 blur-3xl rounded-full aura-pulse" />
                  <img
                    src={currentSong.image}
                    alt={currentSong.title}
                    className="relative w-full aspect-square object-cover rounded-3xl shadow-2xl transition duration-700 group-hover:scale-[1.01]"
                  />
                  {isPlaying && (
                    <div className="absolute bottom-4 left-4 px-3 py-2 rounded-xl bg-black/60 backdrop-blur-md flex items-center gap-2">
                      <MusicBars />
                      <span className="text-xs text-gray-300">Playing</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="w-full max-w-xl mx-auto">
                <div className="flex items-start justify-between gap-5">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-widest text-purple-400 mb-3">
                      {currentSong.genre}
                    </p>
                    <h2 className="text-3xl sm:text-5xl font-bold tracking-tight truncate">
                      {currentSong.title}
                    </h2>
                    <p className="text-gray-400 text-base sm:text-lg mt-2 truncate">
                      {currentSong.artist}
                    </p>
                  </div>

                  <button
                    onClick={() => toggleLike(currentSong)}
                    className="w-11 h-11 rounded-full glass flex items-center justify-center hover:bg-white/10 active:scale-95 transition duration-200 shrink-0"
                    title="Like"
                  >
                    <Heart
                      size={21}
                      fill={isLiked(currentSong) ? "currentColor" : "none"}
                      className={isLiked(currentSong) ? "text-purple-400" : "text-gray-400"}
                    />
                  </button>
                </div>

                <div className="mt-8">
                  <div className="relative">
                    <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-white/10 pointer-events-none">
                      <div
                        className="h-full rounded-full bg-purple-500 transition-[width] duration-200"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={duration}
                      value={currentTime}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        setCurrentTime(next);
                        synthEngine.seekTo(next);
                      }}
                      className="relative w-full"
                      aria-label="Song progress"
                    />
                  </div>

                  <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-4 sm:gap-7 mt-8">
                  <button
                    onClick={() => {
                        setIsShuffle((value) => {
                          const next = !value;
                          showToast(next ? "Shuffle on" : "Shuffle off");
                          return next;
                        });
                      }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
                      isShuffle
                        ? "text-purple-400 bg-purple-500/10"
                        : "text-gray-500 hover:text-white"
                    }`}
                    title="Shuffle"
                  >
                    <Shuffle size={19} />
                  </button>

                  <button
                    onClick={playPreviousSong}
                    className="w-10 h-10 flex items-center justify-center text-gray-300 hover:text-white hover:scale-110 transition"
                    title="Previous"
                  >
                    <SkipBack size={24} fill="currentColor" />
                  </button>

                  <button
                    onClick={() => setIsPlaying((value) => !value)}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition shadow-xl"
                    title={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? (
                      <Pause size={25} fill="currentColor" />
                    ) : (
                      <Play size={25} fill="currentColor" />
                    )}
                  </button>

                  <button
                    onClick={playNextSong}
                    className="w-10 h-10 flex items-center justify-center text-gray-300 hover:text-white hover:scale-110 transition"
                    title="Next"
                  >
                    <SkipForward size={24} fill="currentColor" />
                  </button>

                  <button
                    onClick={() => {
                        setIsRepeat((value) => {
                          const next = !value;
                          showToast(next ? "Repeat on" : "Repeat off");
                          return next;
                        });
                      }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
                      isRepeat
                        ? "text-purple-400 bg-purple-500/10"
                        : "text-gray-500 hover:text-white"
                    }`}
                    title="Repeat"
                  >
                    <Repeat size={19} />
                  </button>
                </div>

                <div className="mt-9 glass rounded-2xl p-4">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={toggleMute}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/5 active:scale-[0.99] transition duration-200"
                      title={isMuted ? "Unmute" : "Mute"}
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX size={18} />
                      ) : (
                        <Volume2 size={18} />
                      )}
                    </button>

                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={volume}
                      onChange={(e) => changeVolume(e.target.value)}
                      className="flex-1"
                      aria-label="Volume"
                    />

                    <span className="text-xs text-gray-500 w-8 text-right">
                      {volume}%
                    </span>
                  </div>
                </div>

                {selectedPlaylist && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
                    <Music2 size={14} />
                    Playing from {selectedPlaylist.title}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <Toast toast={toast} onClose={() => setToast("")} />
    </div>
  );
}

export default App;