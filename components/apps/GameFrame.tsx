import React, { useState } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';

interface GameFrameProps {
  url: string;
  title: string;
  instructions?: string;
}

export const GameFrame: React.FC<GameFrameProps> = ({ url, title, instructions }) => {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="flex flex-col h-full bg-black relative overflow-hidden">
      {/* Loading State */}
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10 bg-black">
          <Loader2 size={48} className="animate-spin text-blue-500 mb-4" />
          <h3 className="text-xl font-bold font-mono">LOADING {title.toUpperCase()}...</h3>
        </div>
      )}

      {/* Game Controls / Header */}
      <div className="bg-gray-900 text-gray-400 text-xs px-2 py-1 flex justify-between items-center border-b border-gray-800 select-none">
        <span>{instructions || 'Use Arrow Keys / Mouse to play'}</span>
        <div className="flex items-center gap-1">
          <AlertTriangle size={10} />
          <span>Audio may require click</span>
        </div>
      </div>

      {/* Iframe */}
      <iframe
        src={url}
        title={title}
        className="flex-1 w-full h-full border-0"
        allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope"
        onLoad={() => setIsLoading(false)}
      />
    </div>
  );
};