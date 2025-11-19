
import React, { useState, useEffect } from 'react';
import { AppId, WindowState, WindowConfig } from './types';
import { Window } from './components/Window';
import { Taskbar } from './components/Taskbar';
import { LoginScreen } from './components/LoginScreen';
import { Notepad } from './components/apps/Notepad';
import { Terminal as TerminalApp } from './components/apps/Terminal';
import { YouTube } from './components/apps/YouTube';
import { VideoPlayer } from './components/apps/VideoPlayer';
import { TicTacToe } from './components/apps/TicTacToe';
import { MusicPlayer } from './components/apps/MusicPlayer';
import { Browser } from './components/apps/Browser';
import { Whiteboard } from './components/apps/Whiteboard';
import { GameFrame } from './components/apps/GameFrame';
import { RobotAssistant } from './components/RobotAssistant';
import { FileText, Info, Settings, Image as ImageIcon, Terminal, Youtube, Film, Gamepad2, Music, Chrome, Power, PenTool, Skull, Grid3X3, Box, Ghost, Activity } from 'lucide-react';

// Standard Apps
const APP_CONFIGS: WindowConfig[] = [
  {
    id: AppId.CHROME,
    title: 'Chrome',
    icon: <Chrome size={18} className="text-blue-600" />,
    component: <Browser />,
    initialSize: { width: 900, height: 650 }
  },
  {
    id: AppId.WHITEBOARD,
    title: 'DrawTogether',
    icon: <PenTool size={18} className="text-indigo-500" />,
    component: <Whiteboard />,
    initialSize: { width: 700, height: 500 }
  },
  {
    id: AppId.NOTEPAD,
    title: 'Notepad',
    icon: <FileText size={18} className="text-yellow-500" />,
    component: <Notepad />,
    initialSize: { width: 500, height: 400 }
  },
  {
    id: AppId.TERMINAL,
    title: 'Terminal',
    icon: <Terminal size={18} className="text-gray-800" />,
    component: <TerminalApp />,
    initialSize: { width: 600, height: 360 }
  },
  {
    id: AppId.YOUTUBE,
    title: 'YouTube',
    icon: <Youtube size={18} className="text-red-600" />,
    component: <YouTube />,
    initialSize: { width: 800, height: 500 }
  },
  {
    id: AppId.VIDEO_PLAYER,
    title: 'Video Player',
    icon: <Film size={18} className="text-pink-500" />,
    component: <VideoPlayer />,
    initialSize: { width: 640, height: 480 }
  },
  {
    id: AppId.MUSIC_PLAYER,
    title: 'Arsha Plays',
    icon: <Music size={18} className="text-emerald-500" />,
    component: <MusicPlayer />,
    initialSize: { width: 380, height: 600 }
  },
  {
    id: AppId.TIC_TAC_TOE,
    title: 'Tic Tac Toe',
    icon: <Gamepad2 size={18} className="text-purple-600" />,
    component: <TicTacToe />,
    initialSize: { width: 400, height: 500 }
  },
  {
    id: AppId.ABOUT,
    title: 'About GlassOS',
    icon: <Info size={18} className="text-green-500" />,
    component: (
      <div className="p-8 flex flex-col items-center justify-center h-full text-center text-gray-700 bg-white">
        <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-4 text-blue-600 shadow-inner">
          <Settings size={32} />
        </div>
        <h1 className="text-2xl font-bold mb-2">GlassOS v1.0</h1>
        <p className="text-sm text-gray-500 max-w-xs leading-relaxed">
          A concept web operating system built with React 18, TypeScript, and Tailwind CSS.
        </p>
        <div className="mt-6 text-xs text-gray-400">
          Designed by a Senior Frontend Engineer
        </div>
      </div>
    ),
    initialSize: { width: 320, height: 380 }
  },
  {
    id: AppId.PHOTOS,
    title: 'Gallery',
    icon: <ImageIcon size={18} className="text-purple-500" />,
    component: (
       <div className="h-full w-full bg-black p-1 overflow-hidden grid grid-cols-2 gap-1">
          <img src="https://picsum.photos/300/300?random=1" className="w-full h-full object-cover hover:opacity-80 transition-opacity cursor-pointer" alt="random" />
          <img src="https://picsum.photos/300/300?random=2" className="w-full h-full object-cover hover:opacity-80 transition-opacity cursor-pointer" alt="random" />
          <img src="https://picsum.photos/300/300?random=3" className="w-full h-full object-cover hover:opacity-80 transition-opacity cursor-pointer" alt="random" />
          <img src="https://picsum.photos/300/300?random=4" className="w-full h-full object-cover hover:opacity-80 transition-opacity cursor-pointer" alt="random" />
       </div>
    ),
    initialSize: { width: 400, height: 400 }
  }
];

// Gaming Mode Apps
const GAME_CONFIGS: WindowConfig[] = [
  {
    id: AppId.GAME_DOOM,
    title: 'DOOM',
    icon: <Skull size={18} className="text-red-600" />,
    component: <GameFrame url="https://dos.zone/player/?bundleUrl=https%3A%2F%2Fcdn.dos.zone%2Fcustom%2Fdos%2Fdoom.jsdos?anonymous=1" title="DOOM" instructions="Controls: Arrow Keys to Move, Ctrl to Fire, Space to Open" />,
    initialSize: { width: 800, height: 600 }
  },
  {
    id: AppId.GAME_2048,
    title: '2048',
    icon: <Grid3X3 size={18} className="text-yellow-500" />,
    component: <GameFrame url="https://play2048.co/" title="2048" instructions="Use Arrow Keys to combine tiles" />,
    initialSize: { width: 500, height: 650 }
  },
  {
    id: AppId.GAME_HEXTRIS,
    title: 'Hextris',
    icon: <Box size={18} className="text-blue-400" />,
    component: <GameFrame url="https://hextris.io/" title="Hextris" instructions="Rotate the hexagon to stack colors" />,
    initialSize: { width: 600, height: 700 }
  },
  {
    id: AppId.GAME_MINECRAFT,
    title: 'Minecraft (Web)',
    icon: <Box size={18} className="text-green-600" />,
    component: <GameFrame url="https://ws.purdue.io/minecraft" title="Minecraft Classic" instructions="WASD to Move, Click to Mine/Place" />,
    initialSize: { width: 850, height: 600 }
  },
  {
    id: AppId.GAME_PACMAN,
    title: 'Pacman',
    icon: <Ghost size={18} className="text-yellow-400" />,
    component: <GameFrame url="https://freepacman.org/" title="Pacman" />,
    initialSize: { width: 600, height: 700 }
  },
  {
    id: AppId.GAME_FLAPPY,
    title: 'Flappy Bird',
    icon: <Activity size={18} className="text-green-400" />,
    component: <GameFrame url="https://flappybird.io/" title="Flappy Bird" instructions="Space/Click to Flap" />,
    initialSize: { width: 400, height: 600 }
  },
  {
    id: AppId.GAME_TETRIS,
    title: 'Tetris',
    icon: <Grid3X3 size={18} className="text-purple-500" />,
    component: <GameFrame url="https://tetris.com/play-tetris" title="Tetris" />,
    initialSize: { width: 600, height: 700 }
  },
  {
    id: AppId.GAME_DINO,
    title: 'Dino Run',
    icon: <Settings size={18} className="text-gray-500" />, // Placeholder icon
    component: <GameFrame url="https://chromedino.com/" title="Dino Run" instructions="Space to Jump" />,
    initialSize: { width: 600, height: 400 }
  },
  {
    id: AppId.GAME_CROSSY,
    title: 'Crossy Road',
    icon: <Activity size={18} className="text-orange-500" />,
    component: <GameFrame url="https://poki.com/en/g/crossy-road" title="Crossy Road" />,
    initialSize: { width: 800, height: 600 }
  },
  {
    id: AppId.GAME_SPACE,
    title: 'Space Invaders',
    icon: <Gamepad2 size={18} className="text-indigo-500" />,
    component: <GameFrame url="https://freeinvaders.org/" title="Space Invaders" />,
    initialSize: { width: 600, height: 600 }
  }
];

// Combine all configs for window management
const ALL_CONFIGS = [...APP_CONFIGS, ...GAME_CONFIGS];

export default function App() {
  // Initial State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isGamingMode, setIsGamingMode] = useState(false);
  
  // Backgrounds
  const NORMAL_BG = 'https://images.unsplash.com/photo-1477346611705-65d1883cee1e?q=80&w=2070&auto=format&fit=crop';
  const GAMING_BG = 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop'; // Neon Cyberpunk

  const [windows, setWindows] = useState<WindowState[]>(
    ALL_CONFIGS.map((app, index) => ({
      ...app,
      isOpen: false, 
      isMinimized: false,
      isMaximized: false,
      position: { x: 50 + (index % 10 * 20), y: 50 + (index % 10 * 20) },
      size: app.initialSize,
      zIndex: index + 1,
    }))
  );

  const [activeWindowId, setActiveWindowId] = useState<AppId | null>(null);
  const [isStartOpen, setIsStartOpen] = useState(false);
  const [highestZIndex, setHighestZIndex] = useState(100);

  // Window Management
  const focusWindow = (id: AppId) => {
    const newZ = highestZIndex + 1;
    setHighestZIndex(newZ);
    setActiveWindowId(id);
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, zIndex: newZ, isMinimized: false } : w
    ));
  };

  const closeWindow = (id: AppId) => {
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, isOpen: false, isMinimized: false, isMaximized: false } : w
    ));
    if (activeWindowId === id) setActiveWindowId(null);
  };

  const toggleMinimize = (id: AppId) => {
    const win = windows.find(w => w.id === id);
    if (win?.isMinimized) {
      focusWindow(id); // Restore
    } else {
      setWindows(prev => prev.map(w => 
        w.id === id ? { ...w, isMinimized: true } : w
      ));
      setActiveWindowId(null);
    }
  };

  const toggleMaximize = (id: AppId) => {
    focusWindow(id);
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, isMaximized: !w.isMaximized } : w
    ));
  };

  const moveWindow = (id: AppId, pos: { x: number, y: number }) => {
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, position: pos } : w
    ));
  };

  const openApp = (id: AppId) => {
    setIsStartOpen(false);
    const win = windows.find(w => w.id === id);
    if (win?.isOpen) {
      focusWindow(id);
    } else {
      setWindows(prev => prev.map(w => 
        w.id === id ? { ...w, isOpen: true, isMinimized: false, zIndex: highestZIndex + 1 } : w
      ));
      setActiveWindowId(id);
      setHighestZIndex(h => h + 1);
    }
  };

  // Desktop click to close start menu
  const handleDesktopClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).id === 'desktop-area') {
      setIsStartOpen(false);
    }
  };

  const toggleGamingMode = () => {
    setIsGamingMode(!isGamingMode);
  };

  // Determine which icons to show on desktop
  const currentDesktopApps = isGamingMode ? GAME_CONFIGS : APP_CONFIGS;

  // If not logged in, show login screen
  if (!isLoggedIn) {
    return <LoginScreen onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div 
      className="h-screen w-screen overflow-hidden bg-cover bg-center font-sans text-gray-900 animate-in fade-in duration-700 transition-all ease-in-out"
      style={{ backgroundImage: `url(${isGamingMode ? GAMING_BG : NORMAL_BG})` }}
      onClick={handleDesktopClick}
    >
      {/* Overlay for gaming mode darker aesthetic */}
      {isGamingMode && <div className="absolute inset-0 bg-black/40 pointer-events-none z-0" />}

      {/* Desktop Icons Area */}
      <div id="desktop-area" className="relative h-full w-full p-4 grid grid-cols-[repeat(auto-fill,100px)] grid-rows-[repeat(auto-fill,100px)] gap-4 content-start z-10">
        
        {/* Desktop Assistant */}
        <RobotAssistant 
          onOpenApp={openApp} 
          isGamingMode={isGamingMode} 
          onToggleGamingMode={toggleGamingMode}
        />

        {currentDesktopApps.map(app => (
          <button 
            key={app.id}
            onClick={() => openApp(app.id)}
            className={`group flex flex-col items-center gap-2 p-2 rounded-xl transition-colors active:bg-white/30 focus:outline-none focus:bg-white/20 z-0
              ${isGamingMode ? 'hover:bg-red-500/20' : 'hover:bg-white/20'}
            `}
          >
            <div className={`w-14 h-14 rounded-2xl shadow-lg flex items-center justify-center transition-transform duration-200 group-hover:scale-105
              ${isGamingMode ? 'bg-gray-900/90 border border-red-500/50 text-red-500' : 'bg-white/90 text-gray-700'}
            `}>
              {React.cloneElement(app.icon as React.ReactElement<{ size?: number | string }>, { size: 28 })}
            </div>
            <span className="text-xs font-medium text-white drop-shadow-md text-center px-1 bg-black/20 rounded-full backdrop-blur-sm border border-transparent">
              {app.title}
            </span>
          </button>
        ))}

        {/* Windows Layer */}
        {windows.map(win => (
          <Window 
            key={win.id}
            windowState={win}
            onClose={closeWindow}
            onMinimize={toggleMinimize}
            onMaximize={toggleMaximize}
            onFocus={focusWindow}
            onMove={moveWindow}
          />
        ))}
      </div>

      {/* Start Menu Overlay */}
      {isStartOpen && (
        <div className="absolute bottom-14 left-4 w-80 bg-white/80 backdrop-blur-xl border border-white/50 rounded-2xl shadow-2xl overflow-hidden z-[10000] animate-[slideUp_0.2s_ease-out]">
          <div className="p-4 border-b border-gray-200/50">
            <div className="text-sm font-semibold text-gray-500 mb-2">Pinned Apps</div>
            <div className="grid grid-cols-4 gap-2">
              {APP_CONFIGS.map(app => (
                <button 
                  key={app.id} 
                  onClick={() => openApp(app.id)}
                  className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-white/50 transition-colors"
                >
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-600">
                    {React.cloneElement(app.icon as React.ReactElement<{ size?: number | string }>, { size: 20 })}
                  </div>
                  <span className="text-[10px] font-medium text-gray-700 truncate w-full text-center">{app.title}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="p-3 bg-gray-50/50 flex items-center justify-between">
             <div className="flex items-center gap-3 px-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs">User</div>
                <span className="text-sm font-medium text-gray-700">Guest User</span>
             </div>
             <button onClick={() => setIsLoggedIn(false)} className="p-2 hover:bg-gray-200 rounded-lg text-gray-600" title="Logout">
               <Power size={16} />
             </button>
          </div>
        </div>
      )}

      <Taskbar 
        windows={windows}
        activeWindowId={activeWindowId}
        onAppClick={(id) => {
          const win = windows.find(w => w.id === id);
          if (win?.isMinimized || activeWindowId !== id) {
            focusWindow(id);
          } else {
            toggleMinimize(id);
          }
        }}
        onStartClick={() => setIsStartOpen(!isStartOpen)}
        isStartOpen={isStartOpen}
      />

      {/* Animation Keyframes */}
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
