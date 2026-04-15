/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Music, 
  Gamepad2, 
  Trophy, 
  RotateCcw,
  Volume2,
  VolumeX
} from 'lucide-react';

// --- Constants & Types ---

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 150;

type Point = { x: number; y: number };

interface Track {
  id: number;
  title: string;
  artist: string;
  url: string;
  cover: string;
}

const TRACKS: Track[] = [
  {
    id: 1,
    title: "Neon Dreams",
    artist: "SynthAI",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/neon1/400/400"
  },
  {
    id: 2,
    title: "Cyber Pulse",
    artist: "Digital Ghost",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/neon2/400/400"
  },
  {
    id: 3,
    title: "Retro Future",
    artist: "Waveform",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/neon3/400/400"
  }
];

// --- Components ---

export default function App() {
  // --- Music State ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // --- Game State ---
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);

  // --- Music Logic ---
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

  const togglePlay = () => setIsPlaying(!isPlaying);
  const nextTrack = () => setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  const prevTrack = () => setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);

  // --- Game Logic ---
  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      // Check collision with self
      if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check collision with food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((s) => s + 10);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isGameOver, isPaused, score, highScore, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction.y !== 1) setDirection({ x: 0, y: -1 }); break;
        case 'ArrowDown': if (direction.y !== -1) setDirection({ x: 0, y: 1 }); break;
        case 'ArrowLeft': if (direction.x !== 1) setDirection({ x: -1, y: 0 }); break;
        case 'ArrowRight': if (direction.x !== -1) setDirection({ x: 1, y: 0 }); break;
        case ' ': setIsPaused(p => !p); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake]);

  return (
    <div className="min-h-screen bg-bg text-glitch-white font-retro p-4 flex flex-col gap-4 relative overflow-hidden">
      {/* CRT Scanline Effect */}
      <div className="scanline" />
      
      {/* Header: Cryptic & Jarring */}
      <header className="flex justify-between items-center border-b-4 border-glitch-magenta pb-2 z-10">
        <div className="text-4xl font-pixel glitch-text tracking-tighter" data-text="NEON_VOID_OS">
          NEON_VOID_OS
        </div>
        <div className="flex gap-8 text-2xl">
          <div className="flex flex-col items-end">
            <span className="text-xs text-glitch-cyan uppercase tracking-widest">DATA_POINTS</span>
            <span className="font-pixel text-glitch-magenta">{score.toString().padStart(5, '0')}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-xs text-glitch-cyan uppercase tracking-widest">MAX_INTEGRITY</span>
            <span className="font-pixel text-glitch-magenta">{highScore.toString().padStart(5, '0')}</span>
          </div>
        </div>
      </header>

      {/* Main Grid: Jarring Contrast */}
      <main className="grid grid-cols-1 lg:grid-cols-[300px_1fr_300px] gap-4 flex-grow z-10">
        
        {/* Left: Audio Protocol */}
        <div className="border-2 border-glitch-cyan p-4 flex flex-col bg-black/80">
          <div className="text-xl font-pixel text-glitch-cyan mb-4 border-b border-glitch-cyan pb-2">
            AUDIO_PROTOCOL
          </div>
          
          <div className="flex flex-col gap-2 mb-4">
            {TRACKS.map((track, index) => (
              <button 
                key={track.id}
                onClick={() => setCurrentTrackIndex(index)}
                className={`p-2 text-left border-l-4 transition-all ${
                  currentTrackIndex === index 
                    ? 'border-glitch-magenta bg-glitch-magenta/20 text-glitch-magenta' 
                    : 'border-transparent hover:bg-glitch-cyan/10 text-glitch-cyan'
                }`}
              >
                <div className="text-sm font-pixel">[{index.toString().padStart(2, '0')}] {track.title}</div>
                <div className="text-xs opacity-60">{track.artist}</div>
              </button>
            ))}
          </div>

          <div className="mt-auto space-y-4 border-t-2 border-glitch-magenta pt-4">
            <div className="font-pixel text-glitch-magenta text-xs animate-pulse">
              SIGNAL_ACTIVE: {currentTrack.title.toUpperCase()}
            </div>
            
            {/* Glitchy Progress Bar */}
            <div className="h-4 bg-glitch-magenta/20 border border-glitch-magenta relative overflow-hidden">
              <motion.div 
                className="h-full bg-glitch-magenta shadow-[0_0_10px_#ff00ff]"
                animate={{ 
                  width: isPlaying ? '100%' : '0%',
                  x: isPlaying ? [0, 2, -2, 0] : 0
                }}
                transition={{ 
                  width: { duration: 180, ease: "linear" },
                  x: { repeat: Infinity, duration: 0.1 }
                }}
              />
            </div>

            <div className="flex justify-between items-center">
              <button onClick={prevTrack} className="text-glitch-cyan hover:text-glitch-magenta transition-colors">
                <SkipBack className="w-8 h-8" />
              </button>
              <button 
                onClick={togglePlay}
                className="w-16 h-16 border-4 border-glitch-cyan text-glitch-cyan flex items-center justify-center hover:bg-glitch-cyan hover:text-black transition-all"
              >
                {isPlaying ? <Pause className="w-10 h-10" fill="currentColor" /> : <Play className="w-10 h-10 ml-1" fill="currentColor" />}
              </button>
              <button onClick={nextTrack} className="text-glitch-cyan hover:text-glitch-magenta transition-colors">
                <SkipForward className="w-8 h-8" />
              </button>
            </div>
          </div>
        </div>

        {/* Center: Simulation Core */}
        <div className="border-4 border-glitch-magenta bg-black relative flex items-center justify-center overflow-hidden">
          {/* Static Noise Overlay Mockup */}
          <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('https://media.giphy.com/media/oEI9uWUznW3pS/giphy.gif')] bg-cover" />
          
          <div className="relative w-[500px] h-[500px] border-2 border-glitch-cyan/30">
            {/* Grid Cells */}
            <div className="absolute inset-0 grid grid-cols-20 grid-rows-20 opacity-20">
              {[...Array(GRID_SIZE * GRID_SIZE)].map((_, i) => (
                <div key={i} className="border-[0.5px] border-glitch-cyan/50" />
              ))}
            </div>

            {/* Snake: Jarring Cyan */}
            {snake.map((segment, i) => (
              <motion.div
                key={`${segment.x}-${segment.y}-${i}`}
                initial={false}
                animate={{ 
                  left: `${(segment.x / GRID_SIZE) * 100}%`,
                  top: `${(segment.y / GRID_SIZE) * 100}%`,
                  scale: i === 0 ? [1, 1.1, 1] : 1
                }}
                transition={{ scale: { repeat: Infinity, duration: 0.2 } }}
                className={`absolute w-[5%] h-[5%] ${
                  i === 0 
                    ? 'bg-glitch-white shadow-[0_0_20px_#00ffff] z-11' 
                    : 'bg-glitch-cyan shadow-[0_0_10px_#00ffff] z-10'
                }`}
              />
            ))}

            {/* Food: Jarring Magenta */}
            <motion.div
              animate={{ 
                scale: [1, 1.5, 1],
                rotate: [0, 90, 180, 270, 360]
              }}
              transition={{ repeat: Infinity, duration: 0.5 }}
              style={{ 
                left: `${(food.x / GRID_SIZE) * 100}%`,
                top: `${(food.y / GRID_SIZE) * 100}%`
              }}
              className="absolute w-[5%] h-[5%] bg-glitch-magenta shadow-[0_0_20px_#ff00ff] z-10"
            />

            {/* Overlays */}
            <AnimatePresence>
              {isPaused && !isGameOver && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20"
                >
                  <button 
                    onClick={() => setIsPaused(false)}
                    className="flex flex-col items-center gap-6 group"
                  >
                    <div className="text-6xl font-pixel text-glitch-cyan glitch-text" data-text="INITIALIZE">
                      INITIALIZE
                    </div>
                    <p className="text-xl text-glitch-magenta animate-pulse">[ PRESS_SPACE_TO_EXECUTE ]</p>
                  </button>
                </motion.div>
              )}

              {isGameOver && (
                <motion.div 
                  initial={{ opacity: 0, x: 100 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="absolute inset-0 bg-glitch-magenta text-black flex flex-col items-center justify-center z-30 p-8 text-center"
                >
                  <h3 className="text-7xl font-pixel mb-4 tracking-tighter">FATAL_ERR</h3>
                  <p className="text-2xl font-bold mb-8 uppercase">Neural link severed. Data loss: {score} units.</p>
                  <button 
                    onClick={resetGame}
                    className="border-8 border-black px-12 py-6 text-4xl font-pixel hover:bg-black hover:text-glitch-magenta transition-all"
                  >
                    REBOOT
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Machine Status */}
        <div className="border-2 border-glitch-cyan p-4 flex flex-col bg-black/80">
          <div className="text-xl font-pixel text-glitch-cyan mb-4 border-b border-glitch-cyan pb-2">
            MACHINE_STATUS
          </div>
          
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <div className="text-xs text-glitch-magenta uppercase">CORE_TEMP</div>
              <div className="text-2xl text-glitch-cyan">0x{Math.floor(Math.random() * 255).toString(16).toUpperCase()} // STABLE</div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="text-xs text-glitch-magenta uppercase">VELOCITY_INDEX</div>
              <div className="text-2xl text-glitch-cyan">{(1000 / GAME_SPEED).toFixed(2)} Hz</div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="text-xs text-glitch-magenta uppercase">NEURAL_SYNC</div>
              <div className="text-2xl text-glitch-cyan">{(score / 100).toFixed(4)}%</div>
            </div>
            
            <div className="mt-auto pt-10 space-y-4 border-t border-glitch-cyan/30">
              <div className="text-xs text-glitch-magenta uppercase">COMMAND_INPUTS</div>
              <div className="text-lg text-glitch-cyan font-pixel">^ v &lt; &gt; : NAV</div>
              <div className="text-lg text-glitch-cyan font-pixel">[SPACE] : SYNC</div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer: Machine-like */}
      <footer className="text-center py-2 border-t-2 border-glitch-magenta z-10">
        <p className="text-sm text-glitch-magenta/50 tracking-[1em] uppercase font-pixel">
          VOID_RUNNER // SYSTEM_ACTIVE // NO_EXIT
        </p>
      </footer>

      {/* Hidden Audio Element */}
      <audio 
        ref={audioRef}
        src={currentTrack.url}
        muted={isMuted}
        onEnded={nextTrack}
      />
    </div>
  );
}
