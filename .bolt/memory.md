# Project memory

## Product intent & audience

- AURA: a music browsing/simulation UI app (no real audio playback, per explicit user instruction).
- Stack: React 19 + Vite + JavaScript + Tailwind CSS 4 + lucide-react icons. Keep this stack; do not rebuild from scratch.
- Simulated player: fixed 3:30 song duration with timer-based auto-advance; volume is cosmetic.

## Brand personality & voice

- Music-app aesthetic with dark/light theming; personality inferred as modern, consumer-friendly streaming UI.

## Visual design & UX direction

- Pages via state switching in `App.jsx`: home, search, library, playlist, nowplaying.
- Home: hero banner, Recently Played row, "Picked for you" grid (ranks by favorite genre, likes, history), Made For You playlists, mood shortcuts (Chill, Energy, Late Night, Focus) → navigate to Search.
- Search: live filter (title/artist/genre), genre chips, recent-search history, empty state.
- Library: liked songs, recently played, playlists with stats cards.
- Playlists: two built-in (read-only) + user-created (create/delete, song picker modal).
- Player: mini player bar (play/pause, prev/next, like, progress) and full-screen Now Playing overlay (seek, shuffle, repeat, volume, mute).
- Responsive: desktop sidebar, mobile bottom nav, toast notifications.
- Theming: dark/light toggle via CSS variables; animations (music bars, floating glow).
- Persistence: likes, recents, custom playlists, volume, recent searches, theme → localStorage.

## Decisions, constraints & rationale

- No audio playback functionality to be added (explicit user constraint).
- Preserve all existing working features; avoid deleting/replacing existing components unnecessarily.
- Wait for explicit user instructions before major design/functionality changes.
- All logic lives in `src/App.jsx` (~2,660 lines) with inline page/component implementations.
- Actually used files: `src/App.jsx`, `src/data/musicData.js`.
- Known dead files (never imported): `src/components/Sidebar.jsx`, `BottomNav.jsx`, `MiniPlayer.jsx`, `MoodCard.jsx`, `MusicCard.jsx`, `PlaylistCard.jsx`, `src/pages/Search.jsx`; `src/data/musicData.jsx` is a stray duplicate with conflicting song data.
- Known bugs to consider: mobile "Liked" nav goes to a non-existent page; repeat/auto-next can get stuck or double-skip (effect fires after manual seek to end); notifications "Mark read" deletes all instead; hardcoded dark ring color on like button breaks light mode; recommendation card inner play-button span has no handler.
- No backend; all state is local to browser. A Supabase database is available if accounts/cloud sync are wanted later.
- Potential refactor: split the monolithic App.jsx; resolve duplicate data files; clean unused components.

## Open questions & assumptions

- User hasn't yet decided which improvements to prioritize (cleanup, bug fixes, backend/Supabase integration, design changes).
- Assumed user wants to eventually address dead files and known bugs, pending instruction.