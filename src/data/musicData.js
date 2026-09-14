export const songs = [
  {
    id: 1,
    title: "Midnight Dreams",
    artist: "Luna Waves",
    genre: "Chill",
    image:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f",
  },
  {
    id: 2,
    title: "After Hours",
    artist: "Neon Echo",
    genre: "Late Night",
    image:
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81",
  },
  {
    id: 3,
    title: "Golden Hour",
    artist: "Nova",
    genre: "Pop",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819",
  },
  {
    id: 4,
    title: "Ocean Eyes",
    artist: "Blue Horizon",
    genre: "Chill",
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30",
  },
  {
    id: 5,
    title: "Electric Love",
    artist: "Neon Hearts",
    genre: "Pop",
    image:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063",
  },
  {
    id: 6,
    title: "Lost in Tokyo",
    artist: "Midnight City",
    genre: "Electronic",
    image:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4",
  },
  {
    id: 7,
    title: "Slow Down",
    artist: "Velvet Sky",
    genre: "Chill",
    image:
      "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b",
  },
  {
    id: 8,
    title: "Runaway",
    artist: "The Waves",
    genre: "Energy",
    image:
      "https://images.unsplash.com/photo-1521337581100-8ca9a73a5f79",
  },
  {
    id: 9,
    title: "Dancing Alone",
    artist: "Luna Waves",
    genre: "Pop",
    image:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a",
  },
  {
    id: 10,
    title: "Night Drive",
    artist: "Neon Echo",
    genre: "Electronic",
    image:
      "https://images.unsplash.com/photo-1519608487953-e999c86e7455",
  },
];

export const recentlyPlayed = songs.slice(0, 4);

export const playlists = [
  {
    id: 1,
    title: "Late Night Vibes",
    description: "Songs for quiet nights.",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819",
    songIds: [2, 6, 10, 1],
  },
  {
    id: 2,
    title: "Chill Escape",
    description: "Slow down and enjoy the moment.",
    image:
      "https://images.unsplash.com/photo-1511379938547-c1f69419868d",
    songIds: [1, 4, 7, 3],
  },
];