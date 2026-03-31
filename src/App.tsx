import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Terminal, Activity } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 100;

const TRACKS = [
  { id: '0x01', title: 'VOID_RESONANCE.wav', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: '0x02', title: 'SYNTHETIC_PULSE.mp3', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: '0x03', title: 'NEURAL_DECAY.ogg', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' }
];

export default function App() {
  // Game State
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isGameActive, setIsGameActive] = useState(false);
  const [logs, setLogs] = useState<string[]>(['SYSTEM INITIALIZED.', 'AWAITING INPUT...']);

  const directionRef = useRef(direction);
  
  // Audio State
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev.slice(-4), `> ${msg}`]);
  };

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsGameActive(false);
    setFood({
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    });
    addLog('SIMULATION RESTARTED.');
  };

  const moveSnake = useCallback(() => {
    if (gameOver || !isGameActive) return;

    setSnake((prev) => {
      const head = prev[0];
      const newHead = { x: head.x + directionRef.current.x, y: head.y + directionRef.current.y };

      // Wall Collision
      if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
        setGameOver(true);
        addLog('CRITICAL ERROR: BOUNDARY BREACH.');
        return prev;
      }

      // Self Collision
      if (prev.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        addLog('CRITICAL ERROR: STRUCTURAL COLLAPSE.');
        return prev;
      }

      const newSnake = [newHead, ...prev];

      // Food Consumption
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((s) => s + 1);
        addLog(`BIOMASS ACQUIRED. SCORE: ${score + 1}`);
        setFood({
          x: Math.floor(Math.random() * GRID_SIZE),
          y: Math.floor(Math.random() * GRID_SIZE)
        });
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [food, gameOver, isGameActive, score]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (!isGameActive && !gameOver && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
        setIsGameActive(true);
        addLog('UPLINK ESTABLISHED. COMMENCING...');
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          if (directionRef.current.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
          if (directionRef.current.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
          if (directionRef.current.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
          if (directionRef.current.x === 0) setDirection({ x: 1, y: 0 });
          break;
        case ' ':
          if (gameOver) resetGame();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGameActive, gameOver]);

  useEffect(() => {
    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake]);

  // Audio Controls
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        addLog('AUDIO STREAM: PAUSED');
      } else {
        audioRef.current.play();
        addLog('AUDIO STREAM: ACTIVE');
      }
      setIsPlaying(!isPlaying);
    }
  };

  const nextTrack = () => {
    setCurrentTrack((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
    addLog('AUDIO STREAM: SKIPPING FORWARD');
  };

  const prevTrack = () => {
    setCurrentTrack((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
    addLog('AUDIO STREAM: SKIPPING BACKWARD');
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.play().catch(() => setIsPlaying(false));
    }
  }, [currentTrack]);

  return (
    <div className="min-h-screen bg-[#020202] text-cyan-400 font-mono flex flex-col items-center justify-center p-4 relative overflow-hidden selection:bg-fuchsia-500 selection:text-white">
      <div className="scanlines"></div>
      <div className="crt-flicker"></div>

      {/* Header */}
      <header className="mb-8 text-center z-10 w-full max-w-4xl flex justify-between items-end border-b-2 border-fuchsia-500 pb-4">
        <div className="text-left">
          <h1 className="text-4xl font-pixel glitch-text tracking-tighter" data-text="NEURAL_SNAKE">
            NEURAL_SNAKE
          </h1>
          <p className="text-fuchsia-500 text-sm mt-2 opacity-80 flex items-center gap-2">
            <Activity size={16} className="animate-pulse" />
            v1.0.4 // CYBERNETIC_TRAINING_MODULE
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs text-cyan-600 mb-1">BIOMASS_EXTRACTED</div>
          <div className="text-4xl font-pixel text-fuchsia-500 drop-shadow-[0_0_8px_rgba(255,0,255,0.8)]">
            {score.toString().padStart(4, '0')}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-col md:flex-row gap-8 z-10 items-start">
        
        {/* Left Panel: Logs */}
        <div className="hidden md:flex flex-col w-64 h-[400px] border border-cyan-800 bg-black/50 p-4 relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
          <div className="flex items-center gap-2 text-fuchsia-500 mb-4 border-b border-cyan-900 pb-2">
            <Terminal size={16} />
            <span className="text-sm">SYS.LOGS</span>
          </div>
          <div className="flex-1 flex flex-col justify-end gap-2 text-xs opacity-80">
            {logs.map((log, i) => (
              <div key={i} className="animate-fade-in">{log}</div>
            ))}
            <div className="animate-pulse">_</div>
          </div>
        </div>

        {/* Center: Game Board */}
        <div className="relative w-full max-w-[400px]">
          <div className="game-grid">
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
              const x = i % GRID_SIZE;
              const y = Math.floor(i / GRID_SIZE);
              const isSnakeHead = snake[0].x === x && snake[0].y === y;
              const isSnakeBody = snake.some((segment, idx) => idx !== 0 && segment.x === x && segment.y === y);
              const isFood = food.x === x && food.y === y;

              return (
                <div
                  key={i}
                  className={`
                    ${isSnakeHead ? 'snake-head' : ''}
                    ${isSnakeBody ? 'snake-segment' : ''}
                    ${isFood ? 'food-item' : ''}
                  `}
                />
              );
            })}
          </div>

          {/* Overlays */}
          {!isGameActive && !gameOver && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm border border-cyan-500/50">
              <div className="text-center animate-pulse">
                <p className="text-3xl md:text-4xl font-pixel text-fuchsia-500 mb-4 glitch-text-fuchsia" data-text="AWAITING INPUT">AWAITING INPUT</p>
                <p className="text-sm">PRESS ANY ARROW KEY TO COMMENCE</p>
              </div>
            </div>
          )}

          {gameOver && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-md border-2 border-fuchsia-500">
              <div className="text-center">
                <h2 className="text-4xl font-pixel text-fuchsia-500 mb-2 glitch-text" data-text="SYSTEM FAILURE">SYSTEM FAILURE</h2>
                <p className="text-cyan-400 mb-6">FINAL SCORE: {score}</p>
                <button 
                  onClick={resetGame}
                  className="px-6 py-2 border border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black transition-colors font-pixel text-xs uppercase tracking-widest"
                >
                  REBOOT [SPACE]
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Audio Player */}
        <div className="w-full md:w-64 border border-fuchsia-900 bg-black/50 p-4 relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-fuchsia-500 to-transparent opacity-50"></div>
          <div className="text-xs text-cyan-600 mb-4 tracking-widest border-b border-fuchsia-900 pb-2">AUDIO_UPLINK</div>
          
          <div className="mb-6">
            <div className="text-fuchsia-500 text-xs mb-1">CURRENT_TRACK:</div>
            <div className="text-sm truncate animate-pulse">{TRACKS[currentTrack].title}</div>
            <div className="text-[10px] text-cyan-700 mt-1">ID: {TRACKS[currentTrack].id} // STATUS: {isPlaying ? 'STREAMING' : 'IDLE'}</div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <button onClick={prevTrack} className="p-2 hover:bg-fuchsia-500/20 text-cyan-500 hover:text-fuchsia-400 transition-colors">
              <SkipBack size={20} />
            </button>
            <button onClick={togglePlay} className="p-3 border border-cyan-500 hover:bg-cyan-500 hover:text-black text-cyan-400 transition-all shadow-[0_0_10px_rgba(0,255,255,0.2)]">
              {isPlaying ? <Pause size={24} /> : <Play size={24} />}
            </button>
            <button onClick={nextTrack} className="p-2 hover:bg-fuchsia-500/20 text-cyan-500 hover:text-fuchsia-400 transition-colors">
              <SkipForward size={20} />
            </button>
          </div>

          <div className="flex items-center gap-2 border-t border-fuchsia-900 pt-4">
            <button onClick={toggleMute} className="text-cyan-600 hover:text-cyan-400">
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <div className="flex-1 h-1 bg-cyan-950 relative overflow-hidden">
              <div className="absolute top-0 left-0 h-full bg-cyan-500 w-1/2 shadow-[0_0_5px_#0ff]"></div>
            </div>
          </div>

          <audio 
            ref={audioRef} 
            src={TRACKS[currentTrack].url} 
            onEnded={nextTrack}
            preload="auto"
          />
        </div>

      </main>

      <footer className="mt-12 text-[10px] text-cyan-800 tracking-widest z-10 text-center">
        WARNING: EXTENDED EXPOSURE MAY CAUSE NEURAL DESYNC. <br/>
        © 2084 CYBERNETICS CORP. ALL RIGHTS RESERVED.
      </footer>
    </div>
  );
}
