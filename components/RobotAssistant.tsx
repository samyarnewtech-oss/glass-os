import React, { useState, useEffect, useRef } from 'react';
import { Bot, Sparkles, Command, MessageSquare, X, Send, Image as ImageIcon, Loader2, Gamepad2 } from 'lucide-react';
import { sendMessageToGemini, generateImage } from '../services/gemini';
import { AppId } from '../types';

interface RobotAssistantProps {
  onOpenApp: (id: AppId) => void;
  isGamingMode: boolean;
  onToggleGamingMode: () => void;
}

type Mode = 'idle' | 'menu' | 'agent' | 'pic_gen' | 'text';

export const RobotAssistant: React.FC<RobotAssistantProps> = ({ onOpenApp, isGamingMode, onToggleGamingMode }) => {
  const [pos, setPos] = useState({ x: window.innerWidth - 150, y: window.innerHeight - 150 });
  const [mode, setMode] = useState<Mode>('idle');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<React.ReactNode>(null);

  // Dragging State
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const isUserPositioned = useRef(false);
  const hasMovedDuringDrag = useRef(false);

  // Refs for animation
  const posRef = useRef(pos);
  const velRef = useRef({ x: 0.8, y: 0.8 });
  const reqRef = useRef<number>(0);
  const isHovered = useRef(false);

  // Initialize random velocity
  useEffect(() => {
    velRef.current = {
      x: (Math.random() > 0.5 ? 1 : -1) * (0.5 + Math.random() * 0.5),
      y: (Math.random() > 0.5 ? 1 : -1) * (0.5 + Math.random() * 0.5)
    };
  }, []);

  // Animation Loop
  useEffect(() => {
    const animate = () => {
      // Only move if in idle, not hovered, not dragging, and user hasn't manually moved it yet
      if (mode === 'idle' && !isHovered.current && !isDragging && !isUserPositioned.current) {
        let { x, y } = posRef.current;
        let { x: vx, y: vy } = velRef.current;
        const width = 64; // Approx width of robot
        const height = 64;

        x += vx;
        y += vy;

        // Bounce off edges
        if (x <= 0 || x >= window.innerWidth - width) {
          vx *= -1;
          x = Math.max(0, Math.min(x, window.innerWidth - width));
        }
        if (y <= 0 || y >= window.innerHeight - height - 48) { // -48 for taskbar
          vy *= -1;
          y = Math.max(0, Math.min(y, window.innerHeight - height - 48));
        }

        posRef.current = { x, y };
        velRef.current = { x: vx, y: vy };
        setPos({ x, y });
      }
      reqRef.current = requestAnimationFrame(animate);
    };

    reqRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(reqRef.current);
  }, [mode, isDragging]);

  // Global Drag Handlers
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        hasMovedDuringDrag.current = true;
        const newX = e.clientX - dragOffset.current.x;
        const newY = e.clientY - dragOffset.current.y;
        
        // Boundary checks
        const clampedX = Math.max(0, Math.min(newX, window.innerWidth - 70));
        const clampedY = Math.max(0, Math.min(newY, window.innerHeight - 70));

        setPos({ x: clampedX, y: clampedY });
        posRef.current = { x: clampedX, y: clampedY };
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    hasMovedDuringDrag.current = false;
    isUserPositioned.current = true; // Disable auto-animation
    dragOffset.current = {
      x: e.clientX - pos.x,
      y: e.clientY - pos.y
    };
  };

  const handleAvatarClick = () => {
    // If we dragged, don't toggle the menu
    if (hasMovedDuringDrag.current) return;
    setMode(mode === 'idle' ? 'menu' : 'idle');
  };

  const handleModeSelect = (newMode: Mode) => {
    setMode(newMode);
    setResponse(null);
    setInput('');
  };

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMode('idle');
  };

  const handleAgentCommand = (cmd: string) => {
    const lower = cmd.toLowerCase();
    let matchedApp: AppId | null = null;
    let appName = "";

    if (lower.includes('youtube')) { matchedApp = AppId.YOUTUBE; appName = "YouTube"; }
    else if (lower.includes('chrome') || lower.includes('browser') || lower.includes('web')) { matchedApp = AppId.CHROME; appName = "Chrome"; }
    else if (lower.includes('note')) { matchedApp = AppId.NOTEPAD; appName = "Notepad"; }
    else if (lower.includes('terminal') || lower.includes('console')) { matchedApp = AppId.TERMINAL; appName = "Terminal"; }
    else if (lower.includes('music') || lower.includes('song')) { matchedApp = AppId.MUSIC_PLAYER; appName = "Music Player"; }
    else if (lower.includes('video') || lower.includes('movie')) { matchedApp = AppId.VIDEO_PLAYER; appName = "Video Player"; }
    else if (lower.includes('draw') || lower.includes('whiteboard') || lower.includes('paint')) { matchedApp = AppId.WHITEBOARD; appName = "Whiteboard"; }
    else if (lower.includes('tic')) { matchedApp = AppId.TIC_TAC_TOE; appName = "Tic Tac Toe"; }
    else if (lower.includes('photo') || lower.includes('gallery')) { matchedApp = AppId.PHOTOS; appName = "Gallery"; }
    else if (lower.includes('doom')) { matchedApp = AppId.GAME_DOOM; appName = "DOOM"; }

    if (matchedApp) {
      setResponse(`Opening ${appName}...`);
      setTimeout(() => {
        onOpenApp(matchedApp!);
        setMode('idle');
      }, 1000);
    } else {
      setResponse("I'm sorry, I couldn't find an app matching that name.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setIsLoading(true);
    setResponse(null);

    try {
      if (mode === 'agent') {
        handleAgentCommand(input);
      } else if (mode === 'text') {
        const text = await sendMessageToGemini([{ role: 'user', text: input }], input);
        setResponse(text);
      } else if (mode === 'pic_gen') {
        const imgData = await generateImage(input);
        setResponse(
          <div className="rounded-lg overflow-hidden border border-gray-200 shadow-sm mt-2">
            <img src={imgData} alt="Generated" className="w-full h-auto" />
          </div>
        );
      }
    } catch (err) {
      setResponse("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
      if (mode !== 'agent') setInput(''); 
    }
  };

  return (
    <div
      className="fixed z-[5]" // Above desktop icons, below windows
      style={{ 
        left: pos.x, 
        top: pos.y, 
        transition: isDragging ? 'none' : (mode !== 'idle' ? 'all 0.5s ease-in-out' : 'none')
      }}
      onMouseEnter={() => isHovered.current = true}
      onMouseLeave={() => isHovered.current = false}
    >
      {/* The Robot Avatar */}
      <button
        onMouseDown={handleMouseDown}
        onClick={handleAvatarClick}
        className={`
          w-16 h-16 rounded-2xl backdrop-blur-md shadow-xl border transition-all duration-300 cursor-move
          flex items-center justify-center 
          ${mode !== 'idle' ? 'scale-110 ring-4 ring-blue-100' : 'hover:scale-110 hover:rotate-6'}
          ${isDragging ? 'scale-105 shadow-2xl ring-2 ring-blue-400' : ''}
          ${isGamingMode 
            ? 'bg-black/80 border-red-500/50 text-red-500 shadow-red-500/20' 
            : 'bg-white/80 border-white/50 text-blue-600'
          }
        `}
      >
        <Bot size={32} />
      </button>

      {/* Interaction Bubble */}
      {mode !== 'idle' && (
        <div className={`
          absolute bottom-20 left-1/2 -translate-x-1/2 w-72 backdrop-blur-xl rounded-2xl shadow-2xl border p-4 animate-in fade-in slide-in-from-bottom-4 duration-200 origin-bottom cursor-default
          ${isGamingMode ? 'bg-black/90 border-red-500/30 text-gray-200' : 'bg-white/90 border-white/50 text-gray-800'}
        `}>
          <button 
            onClick={handleClose}
            className={`absolute top-2 right-2 p-1 rounded-full ${isGamingMode ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-400'}`}
          >
            <X size={14} />
          </button>

          {mode === 'menu' && (
            <div className="flex flex-col gap-2 pt-2">
              <div className={`text-sm font-medium mb-2 text-center ${isGamingMode ? 'text-red-400' : 'text-gray-600'}`}>
                {isGamingMode ? 'GAMING SYSTEMS ACTIVE' : 'What can I do for you?'}
              </div>
              
              <button 
                onClick={() => { onToggleGamingMode(); setMode('idle'); }}
                className={`flex items-center gap-3 p-3 rounded-xl transition-colors text-left border
                  ${isGamingMode 
                    ? 'bg-red-900/20 border-red-500/50 text-red-400 hover:bg-red-900/40' 
                    : 'bg-gray-50 border-transparent hover:bg-gray-100 text-gray-700'}
                `}
              >
                <div className={`p-2 rounded-lg shadow-sm ${isGamingMode ? 'bg-black text-red-500' : 'bg-white text-gray-600'}`}>
                  <Gamepad2 size={18} />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-xs">{isGamingMode ? 'Disable Gaming Mode' : 'Enable Gaming Mode'}</div>
                  <div className={`text-[10px] ${isGamingMode ? 'text-red-300/70' : 'opacity-70'}`}>
                    {isGamingMode ? 'Return to workspace' : 'Switch to 10 curated games'}
                  </div>
                </div>
              </button>

              <div className={`h-px w-full my-1 ${isGamingMode ? 'bg-gray-800' : 'bg-gray-200'}`}></div>

              <button 
                onClick={() => handleModeSelect('agent')}
                className={`flex items-center gap-3 p-3 rounded-xl transition-colors text-left
                   ${isGamingMode ? 'hover:bg-gray-800 text-gray-300' : 'bg-blue-50 hover:bg-blue-100 text-blue-700'}
                `}
              >
                <div className={`p-2 rounded-lg shadow-sm ${isGamingMode ? 'bg-gray-800' : 'bg-white'}`}><Command size={18} /></div>
                <div className="flex-1">
                  <div className="font-semibold text-xs">Agent Mode</div>
                  <div className="text-[10px] opacity-70">Open apps & controls</div>
                </div>
              </button>

              <button 
                onClick={() => handleModeSelect('pic_gen')}
                className={`flex items-center gap-3 p-3 rounded-xl transition-colors text-left
                   ${isGamingMode ? 'hover:bg-gray-800 text-gray-300' : 'bg-purple-50 hover:bg-purple-100 text-purple-700'}
                `}
              >
                <div className={`p-2 rounded-lg shadow-sm ${isGamingMode ? 'bg-gray-800' : 'bg-white'}`}><ImageIcon size={18} /></div>
                <div className="flex-1">
                  <div className="font-semibold text-xs">Pic Gen</div>
                  <div className="text-[10px] opacity-70">Create images with AI</div>
                </div>
              </button>

              <button 
                onClick={() => handleModeSelect('text')}
                className={`flex items-center gap-3 p-3 rounded-xl transition-colors text-left
                   ${isGamingMode ? 'hover:bg-gray-800 text-gray-300' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'}
                `}
              >
                <div className={`p-2 rounded-lg shadow-sm ${isGamingMode ? 'bg-gray-800' : 'bg-white'}`}><MessageSquare size={18} /></div>
                <div className="flex-1">
                  <div className="font-semibold text-xs">Chat</div>
                  <div className="text-[10px] opacity-70">Ask me anything</div>
                </div>
              </button>
            </div>
          )}

          {(mode === 'agent' || mode === 'pic_gen' || mode === 'text') && (
            <div className="flex flex-col h-full">
              <div className="flex items-center gap-2 mb-3 text-xs font-bold opacity-50 uppercase tracking-wider">
                {mode === 'agent' && <><Command size={12} /> Agent Mode</>}
                {mode === 'pic_gen' && <><Sparkles size={12} /> Pic Gen</>}
                {mode === 'text' && <><MessageSquare size={12} /> Chat</>}
              </div>

              {response && (
                <div className={`mb-3 text-sm p-3 rounded-lg border max-h-40 overflow-y-auto 
                  ${isGamingMode ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-gray-50 border-gray-100 text-gray-700'}`}>
                  {response}
                </div>
              )}

              <form onSubmit={handleSubmit} className="relative mt-auto">
                <input
                  autoFocus
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    mode === 'agent' ? "e.g. 'Open YouTube'" :
                    mode === 'pic_gen' ? "Describe an image..." :
                    "Ask a question..."
                  }
                  className={`w-full pl-3 pr-10 py-2 border rounded-lg text-sm focus:ring-2 focus:border-transparent outline-none
                    ${isGamingMode 
                      ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500 focus:ring-red-500' 
                      : 'bg-white border-gray-200 text-gray-900 focus:ring-blue-400'}
                  `}
                />
                <button 
                  type="submit" 
                  disabled={isLoading || !input.trim()}
                  className={`absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md disabled:opacity-50 transition-colors
                    ${isGamingMode ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-gray-900 text-white hover:bg-black'}
                  `}
                >
                  {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                </button>
              </form>
              
              <button 
                onClick={() => setMode('menu')}
                className="mt-2 text-[10px] opacity-50 hover:opacity-100 text-center"
              >
                Back to Menu
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};