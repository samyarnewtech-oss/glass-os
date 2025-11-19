import React from 'react';
import { AppId, WindowState } from '../types';
import { LayoutGrid, Wifi, Battery, Volume2 } from 'lucide-react';

interface TaskbarProps {
  windows: WindowState[];
  activeWindowId: AppId | null;
  onAppClick: (id: AppId) => void;
  onStartClick: () => void;
  isStartOpen: boolean;
}

export const Taskbar: React.FC<TaskbarProps> = ({
  windows,
  activeWindowId,
  onAppClick,
  onStartClick,
  isStartOpen
}) => {
  // Get current time for the tray
  const [time, setTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 h-12 bg-white/70 backdrop-blur-md border-t border-white/40 shadow-lg z-[9999] flex items-center justify-between px-4 select-none">
      
      {/* Start & App Dock */}
      <div className="flex items-center gap-2 h-full">
        <button 
          onClick={onStartClick}
          className={`p-2 rounded-lg transition-all duration-200 ${isStartOpen ? 'bg-blue-100 text-blue-600' : 'hover:bg-white/50 active:scale-95 text-gray-700'}`}
        >
          <LayoutGrid size={20} />
        </button>

        <div className="w-[1px] h-6 bg-gray-300/50 mx-1" />

        <div className="flex items-center gap-1">
          {windows.filter(w => w.isOpen).map((win) => (
            <button
              key={win.id}
              onClick={() => onAppClick(win.id)}
              className={`
                group relative p-2 rounded-lg transition-all duration-200 flex items-center justify-center
                ${activeWindowId === win.id && !win.isMinimized ? 'bg-white/60 shadow-sm' : 'hover:bg-white/40'}
              `}
              title={win.title}
            >
              <div className={`text-gray-700 transition-transform duration-200 ${activeWindowId === win.id && !win.isMinimized ? 'scale-105' : 'scale-100 group-hover:scale-105'}`}>
                {win.icon}
              </div>
              {/* Active Indicator */}
              <div className={`absolute -bottom-1 w-1 h-1 rounded-full bg-gray-400 transition-all duration-300 ${activeWindowId === win.id && !win.isMinimized ? 'w-3 bg-blue-500' : ''}`} />
            </button>
          ))}
        </div>
      </div>

      {/* System Tray */}
      <div className="flex items-center gap-4 text-gray-700 text-xs font-medium">
        <div className="flex items-center gap-3 px-2">
          <Wifi size={16} />
          <Volume2 size={16} />
          <Battery size={16} />
        </div>
        <div className="flex flex-col items-end leading-tight cursor-default hover:bg-white/40 px-2 py-1 rounded-md transition-colors">
          <span>{formatTime(time)}</span>
          <span className="text-[10px] text-gray-500">{formatDate(time)}</span>
        </div>
      </div>
    </div>
  );
};