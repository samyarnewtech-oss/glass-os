import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, ListMusic, Disc } from 'lucide-react';

interface Track {
  id: number;
  title: string;
  artist: string;
  url: string;
  cover: string;
  color: string;
}

const TRACKS: Track[] = [
  {
    id: 1,
    title: "Tech House Vibes",
    artist: "Mixkit",
    url: "https://assets.mixkit.co/music/preview/mixkit-tech-house-vibes-130.mp3",
    cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=500&auto=format&fit=crop",
    color: "from-purple-500 to-indigo-500"
  },
  {
    id: 2,
    title: "Hip Hop Chill",
    artist: "Mixkit Beats",
    url: "https://assets.mixkit.co/music/preview/mixkit-hip-hop-02-269.mp3",
    cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=500&auto=format&fit=crop",
    color: "from-orange-500 to-red-500"
  },
  {
    id: 3,
    title: "Driving Ambition",
    artist: "Ahjay Stelino",
    url: "https://assets.mixkit.co/music/preview/mixkit-driving-ambition-32.mp3",
    cover: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?q=80&w=500&auto=format&fit=crop",
    color: "from-blue-500 to-cyan-500"
  },
  {
    id: 4,
    title: "Serene View",
    artist: "Arsha Originals",
    url: "https://assets.mixkit.co/music/preview/mixkit-serene-view-443.mp3",
    cover: "https://images.unsplash.com/photo-1507838153414-b4b713384ebd?q=80&w=500&auto=format&fit=crop",
    color: "from-green-500 to-teal-500"
  }
];

export const MusicPlayer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [showPlaylist, setShowPlaylist] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleEnded = () => {
    playNext();
  };

  const playNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const playPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 text-gray-800 overflow-hidden relative">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      {/* Background Blur Effect */}
      <div 
        className={`absolute inset-0 bg-gradient-to-br ${currentTrack.color} opacity-20 transition-colors duration-1000 ease-in-out z-0`} 
      />

      {/* Header */}
      <div className="flex items-center justify-between p-4 z-10 relative">
        <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${currentTrack.color} flex items-center justify-center text-white shadow-md`}>
                <Disc size={16} className={isPlaying ? "animate-spin-slow" : ""} />
            </div>
            <span className="font-bold text-sm tracking-wide text-gray-700">ARSHA PLAYS</span>
        </div>
        <button 
          onClick={() => setShowPlaylist(!showPlaylist)}
          className={`p-2 rounded-full transition-colors ${showPlaylist ? 'bg-black/10' : 'hover:bg-black/5'}`}
        >
          <ListMusic size={20} className="text-gray-600" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 z-10 relative transition-all duration-300">
        {!showPlaylist ? (
          <>
            {/* Album Art */}
            <div className="w-52 h-52 sm:w-64 sm:h-64 rounded-2xl shadow-2xl overflow-hidden mb-8 transition-transform duration-500 hover:scale-105 ring-4 ring-white/50">
              <img 
                src={currentTrack.cover} 
                alt="Cover" 
                className="w-full h-full object-cover"
              />
            </div>

            {/* Song Info */}
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-1 line-clamp-1">{currentTrack.title}</h2>
              <p className="text-gray-500 font-medium">{currentTrack.artist}</p>
            </div>
          </>
        ) : (
            <div className="w-full h-full overflow-y-auto pr-2 scrollbar-hide">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Up Next</h3>
                <div className="space-y-2">
                    {TRACKS.map((track, idx) => (
                        <div 
                            key={track.id}
                            onClick={() => {
                                setCurrentTrackIndex(idx);
                                setIsPlaying(true);
                                setShowPlaylist(false); // Optional: close playlist on select
                            }}
                            className={`flex items-center p-2 rounded-xl cursor-pointer transition-all ${currentTrackIndex === idx ? 'bg-white shadow-md scale-[1.02]' : 'hover:bg-white/40'}`}
                        >
                            <img src={track.cover} className="w-10 h-10 rounded-lg object-cover mr-3" alt="art"/>
                            <div className="flex-1 min-w-0">
                                <div className={`text-sm font-bold truncate ${currentTrackIndex === idx ? 'text-black' : 'text-gray-700'}`}>{track.title}</div>
                                <div className="text-xs text-gray-500 truncate">{track.artist}</div>
                            </div>
                            {currentTrackIndex === idx && (
                                <div className="w-2 h-2 rounded-full bg-black ml-2 animate-pulse"></div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        )}
      </div>

      {/* Controls Section */}
      <div className="bg-white/80 backdrop-blur-md p-6 pb-8 rounded-t-3xl shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] z-20">
        {/* Progress Bar */}
        <div className="mb-6">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gray-800 hover:accent-black"
          />
          <div className="flex justify-between text-[10px] text-gray-500 font-medium mt-2">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-center gap-8">
          <button 
            onClick={playPrev}
            className="text-gray-400 hover:text-gray-800 transition-colors"
          >
            <SkipBack size={24} fill="currentColor" />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-16 h-16 bg-gray-900 text-white rounded-full flex items-center justify-center shadow-xl hover:bg-black hover:scale-105 active:scale-95 transition-all"
          >
            {isPlaying ? (
              <Pause size={28} fill="currentColor" />
            ) : (
              <Play size={28} fill="currentColor" className="ml-1" />
            )}
          </button>

          <button 
            onClick={playNext}
            className="text-gray-400 hover:text-gray-800 transition-colors"
          >
            <SkipForward size={24} fill="currentColor" />
          </button>
        </div>

        {/* Volume */}
        <div className="flex items-center justify-center gap-3 mt-6 px-8 opacity-0 hover:opacity-100 transition-opacity duration-300">
            <Volume2 size={14} className="text-gray-400" />
            <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01" 
                value={volume} 
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-24 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gray-400"
            />
        </div>
      </div>
    </div>
  );
};