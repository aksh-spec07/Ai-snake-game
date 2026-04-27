/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { motion } from 'motion/react';
import { Music, Gamepad2, Github } from 'lucide-react';

export default function App() {
  const [score, setScore] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Dynamic Background Noise/Glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ 
            opacity: [0.1, 0.15, 0.1],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute -top-1/4 -left-1/4 w-[150%] h-[150%] bg-[radial-gradient(circle_at_20%_30%,rgba(6,182,212,0.15)_0%,transparent_50%),radial-gradient(circle_at_80%_70%,rgba(236,72,153,0.1)_0%,transparent_50%)]" 
        />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/stardust.png")' }} />
      </div>

      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        {/* Sidebar / Left Column */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col gap-2"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
                <Gamepad2 className="text-cyan-400" size={24} />
              </div>
              <h1 className="text-3xl font-black uppercase tracking-tighter italic font-display">
                Neon<span className="text-zinc-500">Rhythm</span>
              </h1>
            </div>
            <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest pl-12">
              Cyber-Retro Protocol v1.4
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="hidden lg:block bg-zinc-900/40 backdrop-blur-md border border-zinc-800 rounded-2xl p-6 flex-grow"
          >
            <h4 className="text-[10px] font-mono uppercase tracking-[0.3em] text-zinc-500 mb-6 flex items-center gap-2">
                <Music size={12} /> Live Transmission
            </h4>
            
            <div className="space-y-6">
              {[
                { label: "Status", value: isMusicPlaying ? "CONNECTED" : "STANDBY", color: isMusicPlaying ? "text-cyan-400" : "text-zinc-600" },
                { label: "Channel", value: "88.4 FM SYNTH", color: "text-zinc-100" },
                { label: "BPM", value: "128", color: "text-zinc-100" },
                { label: "Neural Sync", value: isMusicPlaying ? "98.2%" : "---", color: isMusicPlaying ? "text-pink-500" : "text-zinc-600" }
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center border-b border-zinc-800 pb-4">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase">{item.label}</span>
                  <span className={`text-xs font-mono ${item.color}`}>{item.value}</span>
                </div>
              ))}
            </div>

            <div className="mt-8">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase">System Output</span>
                    <span className="text-[10px] font-mono text-zinc-500 uppercase">{score} / 1000</span>
                </div>
                <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, (score / 1000) * 100)}%` }}
                        className="h-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)]"
                    />
                </div>
            </div>
          </motion.div>
        </div>

        {/* Center / Game Column */}
        <motion.div
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           className="lg:col-span-8 space-y-6"
        >
          <SnakeGame 
            onScoreChange={setScore} 
            isMusicPlaying={isMusicPlaying} 
          />

          <MusicPlayer onPlayStateChange={setIsMusicPlaying} />
        </motion.div>
      </div>

      {/* Footer Meta */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-12 flex items-center justify-center gap-8 text-[10px] font-mono text-zinc-600 uppercase tracking-widest"
      >
        <span className="flex items-center gap-2">© 2026 DIGITAL DRIFT SYSTEMS</span>
        <span className="w-1 h-1 bg-zinc-800 rounded-full" />
        <span className="flex items-center gap-2 cursor-pointer hover:text-zinc-400 transition-colors">
            <Github size={12} /> Source Code
        </span>
      </motion.div>
    </div>
  );
}
