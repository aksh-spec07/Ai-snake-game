import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameStatus, Point } from '../types';
import { GRID_SIZE, INITIAL_SPEED, MIN_SPEED, SPEED_INCREMENT } from '../constants';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, Play, Pause } from 'lucide-react';

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
  isMusicPlaying: boolean;
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ onScoreChange, isMusicPlaying }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Point>({ x: 0, y: -1 });
  const [status, setStatus] = useState<GameStatus>('idle');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  
  const moveRequestRef = useRef<number | null>(null);
  const lastMoveTimeRef = useRef<number>(0);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Ensure food doesn't spawn on snake
      if (!currentSnake.some(p => p.x === newFood.x && p.y === newFood.y)) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood([{ x: 10, y: 10 }]));
    setDirection({ x: 0, y: -1 });
    setStatus('playing');
    setScore(0);
    onScoreChange(0);
    setSpeed(INITIAL_SPEED);
  };

  const gameOver = () => {
    setStatus('gameOver');
    if (score > highScore) setHighScore(score);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowUp': if (direction.y !== 1) setDirection({ x: 0, y: -1 }); break;
      case 'ArrowDown': if (direction.y !== -1) setDirection({ x: 0, y: 1 }); break;
      case 'ArrowLeft': if (direction.x !== 1) setDirection({ x: -1, y: 0 }); break;
      case 'ArrowRight': if (direction.x !== -1) setDirection({ x: 1, y: 0 }); break;
      case ' ': 
        if (status === 'playing') setStatus('paused');
        else if (status === 'paused') setStatus('playing');
        else if (status === 'idle' || status === 'gameOver') resetGame();
        break;
    }
  }, [direction, status]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const moveSnake = useCallback((time: number) => {
    if (status !== 'playing') {
      moveRequestRef.current = requestAnimationFrame(moveSnake);
      return;
    }

    if (time - lastMoveTimeRef.current < speed) {
      moveRequestRef.current = requestAnimationFrame(moveSnake);
      return;
    }

    lastMoveTimeRef.current = time;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      // Collision check
      if (prevSnake.some(p => p.x === newHead.x && p.y === newHead.y)) {
        gameOver();
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Food check
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(curr => {
          const next = curr + 10;
          onScoreChange(next);
          return next;
        });
        setFood(generateFood(newSnake));
        setSpeed(s => Math.max(MIN_SPEED, s - SPEED_INCREMENT));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });

    moveRequestRef.current = requestAnimationFrame(moveSnake);
  }, [status, direction, food, speed, generateFood, onScoreChange]);

  useEffect(() => {
    moveRequestRef.current = requestAnimationFrame(moveSnake);
    return () => {
      if (moveRequestRef.current) cancelAnimationFrame(moveRequestRef.current);
    };
  }, [moveSnake]);

  // Render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear canvas
    ctx.fillStyle = '#0a0a0b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid (Subtle)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(canvas.width, i * cellSize);
        ctx.stroke();
    }

    // Food
    ctx.fillStyle = '#ff007f'; // Neon Pink
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff007f';
    ctx.beginPath();
    ctx.arc(
        food.x * cellSize + cellSize / 2,
        food.y * cellSize + cellSize / 2,
        cellSize / 2.5,
        0,
        Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;

    // Snake
    snake.forEach((p, i) => {
      const isHead = i === 0;
      ctx.fillStyle = isHead ? '#00f2ff' : '#0072ff'; // Cyan to blue
      ctx.shadowBlur = isHead ? 10 : 0;
      ctx.shadowColor = '#00f2ff';
      
      // Rounded rectangles for snake
      const radius = cellSize / 4;
      const x = p.x * cellSize + 1;
      const y = p.y * cellSize + 1;
      const w = cellSize - 2;
      const h = cellSize - 2;
      
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radius);
      ctx.fill();
    });

  }, [snake, food]);

  return (
    <div className="relative group">
      <div className="absolute -inset-1 bg-gradient-to-r from-pink-500 to-cyan-500 rounded-lg blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
      <div className="relative bg-zinc-950 rounded-lg overflow-hidden border border-zinc-800 shadow-2xl">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="w-full h-auto aspect-square"
          style={{ imageRendering: 'pixelated' }}
        />

        <AnimatePresence>
          {status !== 'playing' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center"
            >
              {status === 'idle' && (
                <motion.div
                  initial={{ y: 20 }}
                  animate={{ y: 0 }}
                  className="space-y-6"
                >
                  <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-cyan-400 to-pink-500 tracking-tighter uppercase font-display italic">
                    Neon Rhythm
                  </h2>
                  <p className="text-zinc-400 font-mono text-xs uppercase tracking-[0.2em]">
                    Use Arrows to move • Space to Start
                  </p>
                  <button
                    onClick={resetGame}
                    className="flex items-center gap-2 px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-full transition-all hover:scale-105 active:scale-95 group"
                  >
                    <Play size={20} fill="currentColor" />
                    START ENGINE
                  </button>
                </motion.div>
              )}

              {status === 'paused' && (
                <div className="space-y-6">
                  <h2 className="text-4xl font-bold text-white tracking-tighter uppercase italic">Paused</h2>
                  <button
                    onClick={() => setStatus('playing')}
                    className="flex items-center gap-2 px-8 py-3 bg-pink-500 hover:bg-pink-400 text-white font-bold rounded-full transition-all"
                  >
                    <Play size={20} fill="currentColor" />
                    RESUME
                  </button>
                </div>
              )}

              {status === 'gameOver' && (
                <motion.div
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <h2 className="text-5xl font-black text-pink-500 tracking-tighter uppercase italic">CRASHED</h2>
                    <div className="text-zinc-400 font-mono text-sm uppercase">Score: {score}</div>
                  </div>
                  
                  <div className="flex gap-4">
                    <button
                      onClick={resetGame}
                      className="flex items-center gap-2 px-6 py-3 bg-zinc-100 hover:bg-white text-black font-bold rounded-full transition-all"
                    >
                      <RotateCcw size={18} />
                      RETRY
                    </button>
                    <button
                      onClick={() => setStatus('idle')}
                      className="flex items-center gap-2 px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-full border border-zinc-700"
                    >
                      MENU
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* HUD Overlay */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
          <div className="space-y-1">
            <div className="text-[10px] font-mono text-cyan-400/70 uppercase tracking-widest leading-none">Score</div>
            <div className="text-2xl font-bold text-white leading-none tabular-nums font-mono">
                {score.toString().padStart(4, '0')}
            </div>
          </div>
          <div className="space-y-1 text-right">
            <div className="text-[10px] font-mono text-pink-400/70 uppercase tracking-widest leading-none flex items-center justify-end gap-1">
                <Trophy size={10} /> Best
            </div>
            <div className="text-2xl font-bold text-white transition-all leading-none tabular-nums font-mono opacity-50">
                {highScore.toString().padStart(4, '0')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
