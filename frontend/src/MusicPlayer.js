import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Search } from "lucide-react";

function MusicPlayer() {
  const [playlist, setPlaylist] = useState([]);
  const [originalPlaylist, setOriginalPlaylist] = useState([]);
  const [currentSong, setCurrentSong] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [repeatMode, setRepeatMode] = useState("off"); // off, one, all
  const [searchTerm, setSearchTerm] = useState("queen"); // default search
  const [showSearch, setShowSearch] = useState(false); // collapsible search
  const audioRef = useRef(null);
  const searchRef = useRef(null); // ref for outside click detection

  // Fetch songs from iTunes API
  useEffect(() => {
    fetch(`https://itunes.apple.com/search?term=${searchTerm}&entity=song&limit=20`)
      .then((res) => res.json())
      .then((data) => {
        const songs = data.results.map((song) => ({
          id: song.trackId,
          name: song.trackName,
          file: song.previewUrl,
        }));
        setPlaylist(songs);
        setOriginalPlaylist(songs);
        setCurrentSong(0);
      });
  }, [searchTerm]);

  // Handle clicks outside search bar
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearch(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) audioRef.current.pause();
    else audioRef.current.play();
    setIsPlaying(!isPlaying);
  };

  const nextSong = () => {
    setCurrentSong((prev) => (prev + 1) % playlist.length);
    setIsPlaying(true);
  };

  const prevSong = () => {
    setCurrentSong((prev) => (prev - 1 + playlist.length) % playlist.length);
    setIsPlaying(true);
  };

  const toggleShuffle = () => {
    if (!isShuffled) {
      const shuffled = [...playlist];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      setPlaylist(shuffled);
      setCurrentSong(0);
      setIsPlaying(true);
    } else {
      setPlaylist(originalPlaylist);
      setCurrentSong(0);
      setIsPlaying(true);
    }
    setIsShuffled(!isShuffled);
  };

  const toggleRepeat = () => {
    if (repeatMode === "off") setRepeatMode("one");
    else if (repeatMode === "one") setRepeatMode("all");
    else setRepeatMode("off");
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.play();
      else audioRef.current.pause();
    }
  }, [currentSong, isPlaying]);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      {/* Navbar */}
      <header className="bg-gray-800 p-4 w-full shadow-md flex items-center justify-between">
        <h1 className="text-xl font-bold">My Music Player</h1>

        {/* Collapsible search */}
        <div ref={searchRef} className="flex items-center gap-2">
          <Search
            size={24}
            className="cursor-pointer hover:text-green-400"
            onClick={() => setShowSearch(!showSearch)}
          />
          {showSearch && (
            <input
              type="text"
              placeholder="Search artist or song..."
              className="p-2 rounded text-black w-60 transition-all duration-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          )}
        </div>
      </header>

      {/* Centered main content */}
      <div className="flex-grow flex items-center justify-center w-full">
        <div className="bg-gray-800 rounded-2xl shadow-lg p-6 w-96 text-center">
          {playlist.length > 0 ? (
            <>
              {/* Song name */}
              <h2 className="text-lg font-semibold mb-4">{playlist[currentSong].name}</h2>

              {/* Audio element */}
              <audio
                ref={audioRef}
                src={playlist[currentSong].file}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={() => setDuration(audioRef.current.duration)}
                onEnded={() => {
                  if (repeatMode === "one") {
                    audioRef.current.currentTime = 0;
                    setIsPlaying(true);
                  } else if (repeatMode === "all") nextSong();
                  else if (currentSong < playlist.length - 1) nextSong();
                  else setIsPlaying(false);
                }}
              />

              {/* Progress bar */}
              <div
                className="w-full bg-gray-700 h-2 rounded mb-2 cursor-pointer"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickX = e.clientX - rect.left;
                  const newTime = (clickX / rect.width) * duration;
                  audioRef.current.currentTime = newTime;
                  setCurrentTime(newTime);
                  setProgress((newTime / duration) * 100);
                }}
              >
                <div className="bg-green-500 h-2 rounded" style={{ width: `${progress}%` }} />
              </div>

              {/* Time display */}
              <div className="flex justify-between text-sm text-gray-300 mb-4">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>

              {/* Controls */}
              <div className="flex justify-center items-center gap-6 mb-4">
                <button
                  onClick={toggleRepeat}
                  className={`p-2 rounded hover:bg-gray-600 ${
                    repeatMode !== "off" ? "bg-green-500" : "bg-gray-700"
                  }`}
                >
                  <Repeat size={24} />
                </button>

                <button onClick={prevSong} className="p-2 hover:text-green-400">
                  <SkipBack size={28} />
                </button>

                <button
                  onClick={togglePlay}
                  className="p-4 bg-green-500 rounded-full hover:bg-green-600"
                >
                  {isPlaying ? <Pause size={32} /> : <Play size={32} />}
                </button>

                <button onClick={nextSong} className="p-2 hover:text-green-400">
                  <SkipForward size={28} />
                </button>

                <button
                  onClick={toggleShuffle}
                  className={`p-2 rounded hover:bg-gray-600 ${
                    isShuffled ? "bg-green-500" : "bg-gray-700"
                  }`}
                >
                  <Shuffle size={24} />
                </button>
              </div>

              {/* Collapsible playlist */}
              <button
                onClick={() => setShowPlaylist(!showPlaylist)}
                className="w-full bg-gray-700 p-2 rounded-lg mb-3 hover:bg-gray-600"
              >
                {showPlaylist ? "Hide Playlist" : "Show Playlist"}
              </button>

              {showPlaylist && (
                <div className="bg-gray-700 rounded-lg p-2 max-h-40 overflow-y-auto playlist-scrollbar">
                  {playlist.map((song, index) => (
                    <p
                      key={song.id}
                      className={`cursor-pointer p-2 rounded ${
                        index === currentSong ? "bg-green-600" : "hover:bg-gray-600"
                      }`}
                      onClick={() => setCurrentSong(index)}
                    >
                      {song.name}
                    </p>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p>Loading playlist...</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default MusicPlayer;
