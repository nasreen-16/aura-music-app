# Project memory

## Product intent & audience

- AURA: a music browsing/playback app. Originally a simulation UI; user has since asked to add audio, superseding the earlier "no audio" constraint.
- Song catalog is fictional (no real recordings), so playback uses a Web Audio API synthesizer (`src/audio/synthEngine.js`) that composes each track live based on genre (lo-fi ~68–74 BPM for Chill/Late Night, pop 116 BPM, electronic 124 BPM, energy 132 BPM) with chord pads, bass, arpeggios, and drums.
- Stack: React 19 + Vite + JavaScript + Tailwind CSS 4 + lucide-react icons. Keep this stack; do not rebuild from scratch.

## Brand personality & voice

- Music-app aesthetic with dark/light theming; personality inferred as modern, consumer-friendly streaming UI.

## Visual design & UX direction

- Pages via state switching in `App.jsx`: home, search, library, playlist, nowplaying.
- Home: hero banner, Recently Played row, "Picked for you" grid (ranks by favorite genre, likes, history), Made For You playlists, mood shortcuts (Chill, Energy, Late Night, Focus) → Search.
- Search: live filter (title/artist/genre), genre chips, recent-search history, empty state.
- Library: liked songs, recently played, playlists with stats cards.
- Playlists: two built-in (read-only) + user-created (create/delete, song picker modal).
- Player: mini player bar + full-screen Now Playing overlay; playback is real (synth engine drives progress for sync), supports seek, shuffle, repeat, volume, mute; browser requires user gesture before audio (satisfied via play button).
- Responsive: desktop sidebar, mobile bottom nav, toast notifications.
- Theming: dark/light via CSS variables; animations (music bars, floating glow).
- Persistence: likes, recents, custom playlists, volume, recent searches, theme → localStorage.

## Decisions, constraints & rationale

- Audio engine is procedural (Web Audio), not streamed files — necessary because the catalog has no real audio assets.
- Preserve all existing working features; avoid deleting/replacing components unnecessarily; wait for explicit instructions before major changes.
- App logic lives in `src/App.jsx` (~2,660 lines) plus `src/data/musicData.js` and `src/audio/synthEngine.js`.
- Known dead files (never imported): `src/components/Sidebar.jsx`, `BottomNav.jsx`, `MiniPlayer.jsx`, `MoodCard.jsx`, `MusicCard.jsx`, `PlaylistCard.jsx`, `src/pages/Search.jsx`; `src/data/musicData.jsx` is a stray duplicate with conflicting data.
- Known bugs to consider: mobile "Liked" nav targets a non-existent page; notifications "Mark read" deletes all; hardcoded dark ring color on like button breaks light mode; recommendation card inner play-button span has no handler. (Earlier repeat/auto-next and seek bugs were fixed during the audio integration.)
- No backend; all state is local to browser. A Supabase database is available if accounts/cloud sync are wanted later.
- Codebase was cleaned to fully pass lint and build during audio work (fixed window global timer, ref-during-render, use-before-declaration issues).
- Potential refactor: split monolithic App.jsx; resolve duplicate data files; clean unused components.

## Open questions & assumptions

- Whether to further address dead files, remaining known bugs, Supabase integration, or design changes — awaiting user direction.
- Assumed the synthesized audio approach is acceptable long-term; user may later want real audio files instead.