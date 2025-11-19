import React, { useState, useEffect, useRef, useCallback } from 'react';
import { WindowState, AppId } from '../types';
import { X, Minus, Square, Maximize2 } from 'lucide-react';

interface WindowProps {
  windowState: WindowState;
  onClose: (id: AppId) => void;
  onMinimize: (id: AppId) => void;
  onMaximize: (id: AppId) => void;
  onFocus: (id: AppId) => void;
  onMove: (id: AppId, pos: { x: number, y: number }) => void;
}

export const Window: React.FC<WindowProps> = ({
  windowState,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
  onMove
}) => {
  const { id, title, isOpen, isMinimized, isMaximized, position, size, zIndex, component } = windowState;
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef<{ x: number, y: number }>({ x: 0, y: 0 });
  const windowRef = useRef<HTMLDivElement>(null);

  // Handle dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    // Only allow dragging from the header
    if ((e.target as HTMLElement).closest('.window-controls')) return;
    
    onFocus(id);
    setIsDragging(true);
    dragStartPos.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y
    };
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || isMaximized) return;
    
    const newX = e.clientX - dragStartPos.current.x;
    const newY = e.clientY - dragStartPos.current.y;
    
    // Simple boundary check to keep title bar somewhat on screen
    const constrainedY = Math.max(0, newY);
    
    onMove(id, { x: newX, y: constrainedY });
  }, [isDragging, isMaximized, id, onMove]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  if (!isOpen || isMinimized) return null;

  const style: React.CSSProperties = isMaximized ? {
    top: 0,
    left: 0,
    width: '100%',
    height: 'calc(100% - 48px)', // Subtract taskbar height
    transform: 'none',
    borderRadius: 0,
  } : {
    top: position.x !== -1 ? position.y : '10%', // Default positioning fallback
    left: position.x !== -1 ? position.x : '10%',
    width: size.width,
    height: size.height,
  };

  return (
    <div
      ref={windowRef}
      className={`absolute flex flex-col bg-white/90 backdrop-blur-xl shadow-2xl overflow-hidden transition-shadow duration-200 border border-white/40
        ${isMaximized ? '' : 'rounded-xl'}`}
      style={{
        ...style,
        zIndex,
        transition: isDragging ? 'none' : 'width 0.2s, height 0.2s, top 0.2s, left 0.2s',
      }}
      onMouseDown={() => onFocus(id)}
    >
      {/* Title Bar */}
      <div
        className="h-10 bg-gray-100/50 border-b border-gray-200/50 flex items-center justify-between px-3 select-none cursor-default"
        onMouseDown={handleMouseDown}
        onDoubleClick={() => onMaximize(id)}
      >
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          {windowState.icon}
          <span>{title}</span>
        </div>
        
        <div className="window-controls flex items-center gap-2">
          <button 
            onClick={(e) => { e.stopPropagation(); onMinimize(id); }}
            className="p-1.5 hover:bg-gray-200 rounded-md transition-colors text-gray-600"
          >
            <Minus size={14} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onMaximize(id); }}
            className="p-1.5 hover:bg-gray-200 rounded-md transition-colors text-gray-600"
          >
            {isMaximized ? <Square size={12} /> : <Maximize2 size={12} />}
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onClose(id); }}
            className="p-1.5 hover:bg-red-500 hover:text-white rounded-md transition-colors text-gray-600"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative bg-white/50">
        {component}
      </div>
    </div>
  );
};