import React, { useState, useRef } from "react";

const songs = [
  {
    id: 1,
    title: "Song One",
    artist: "Artist A",
    url: "/songs/song1.mp3", // from public/songs/
  },
  {
    id: 2,
    title: "Song Two",
    artist: "Artist B",
    url: "/songs/song2.mp3",
  },
];

export default function MusicPlayer() {
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  const playPauseHandler = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const nextSong = () => {
    setCurrentSongIndex((prev) => (prev + 1) % songs.length);
    setIsPlaying(false);
  };

  const prevSong = () => {
    setCurrentSongIndex((prev) =>
      prev === 0 ? songs.length - 1 : prev - 1
    );
    setIsPlaying(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white">
      <h1 className="text-3xl font-bold mb-6">🎵 Music Player</h1>

      <div className="bg-gray-800 p-6 rounded-2xl shadow-lg w-96 text-center">
        <h2 className="text-xl font-semibold">{songs[currentSongIndex].title}</h2>
        <p className="text-gray-400">{songs[currentSongIndex].artist}</p>

        <audio ref={audioRef} src={songs[currentSongIndex].url} onEnded={nextSong}></audio>

        <div className="flex justify-center gap-6 mt-6">
          <button onClick={prevSong} className="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600">⏮ Prev</button>
          <button onClick={playPauseHandler} className="px-6 py-2 bg-green-600 rounded-lg hover:bg-green-500">
            {isPlaying ? "⏸ Pause" : "▶ Play"}
          </button>
          <button onClick={nextSong} className="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600">⏭ Next</button>
        </div>
      </div>
    </div>
  );
}
