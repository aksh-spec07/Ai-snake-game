import React, { useState, useRef, useEffect } from 'react';
import { Track } from '../types';
import { TRACKS } from '../constants';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  VolumeX,
  Music,
  Disc
} from 'lucide-react';

interface MusicPlayerProps {
  onPlayStateChange: (isPlaying: boolean) => void;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({ onPlayStateChange }) => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {
            // Handle autoplay restrictions
            setIsPlaying(false);
            onPlayStateChange(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    onPlayStateChange(isPlaying);
  }, [isPlaying, onPlayStateChange]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const toggleMute = () => setIsMuted(!isMuted);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(isNaN(p) ? 0 : p);
    }
  };

  const handleEnded = () => {
    nextTrack();
  };

  return (
    <div className="bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6 w-full shadow-xl">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        muted={isMuted}
      />

      <div className="flex flex-col md:flex-row items-center gap-6">
        {/* Album Art Container */}
        <div className="relative group flex-shrink-0">
          <motion.div
            animate={{ 
              rotate: isPlaying ? 360 : 0,
            }}
            transition={{ 
              duration: 8, 
              repeat: Infinity, 
              ease: "linear" 
            }}
            className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-zinc-800 relative z-10"
          >
            <img
              src={currentTrack.cover}
              alt={currentTrack.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-black/20 to-transparent pointer-events-none" />
          </motion.div>
          
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-zinc-900 border-2 border-zinc-700 rounded-full z-20 flex items-center justify-center">
            <div className="w-2 h-2 bg-zinc-800 rounded-full" />
          </div>
          
          {/* Pulsing Backglow */}
          {isPlaying && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.1, 0.3]
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 bg-cyan-500 rounded-full blur-2xl -z-10"
            />
          )}
        </div>

        {/* Info & Controls */}
        <div className="flex-grow space-y-4 w-full">
          <div className="space-y-1">
            <AnimatePresence mode="wait">
              <motion.h3
                key={currentTrack.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="text-2xl font-bold text-zinc-100 tracking-tight"
              >
                {currentTrack.title}
              </motion.h3>
            </AnimatePresence>
            <p className="text-cyan-400 font-mono text-sm uppercase tracking-wider">
              {currentTrack.artist}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-cyan-500 to-pink-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button 
                onClick={prevTrack}
                className="text-zinc-400 hover:text-white transition-colors"
              >
                <SkipBack size={24} fill="currentColor" />
              </button>
              
              <button
                onClick={togglePlay}
                className="w-12 h-12 flex items-center justify-center bg-zinc-100 dark:bg-white text-black rounded-full hover:scale-105 transition-transform"
              >
                {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
              </button>

              <button 
                onClick={nextTrack}
                className="text-zinc-400 hover:text-white transition-colors"
              >
                <SkipForward size={24} fill="currentColor" />
              </button>
            </div>

            <div className="flex items-center gap-4 text-zinc-400">
                <button onClick={toggleMute} className="hover:text-white">
                    {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>
                <Disc className={isPlaying ? 'animate-spin-slow text-pink-500' : 'text-zinc-600'} size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Playlist Preview */}
      <div className="mt-8 grid grid-cols-3 gap-2">
        {TRACKS.map((track, index) => (
          <button
            key={track.id}
            onClick={() => {
              setCurrentTrackIndex(index);
              setIsPlaying(true);
            }}
            className={`group relative h-16 rounded-lg overflow-hidden border-2 transition-all ${
              currentTrackIndex === index 
                ? 'border-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]' 
                : 'border-transparent hover:border-zinc-700'
            }`}
          >
            <img 
              src={track.cover} 
              className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity"
              alt={track.title}
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
            <div className="relative z-10 h-full flex flex-col justify-end p-2">
                <div className="text-[10px] font-bold text-white truncate uppercase font-display leading-tight">{track.title}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
