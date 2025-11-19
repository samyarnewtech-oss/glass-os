import React, { useState, useRef, useEffect } from 'react';
import { Upload, Film } from 'lucide-react';

export const VideoPlayer: React.FC = () => {
  const [src, setSrc] = useState('http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Revoke previous object URL if it was a local file to avoid memory leaks
      if (src.startsWith('blob:')) {
        URL.revokeObjectURL(src);
      }
      const url = URL.createObjectURL(file);
      setSrc(url);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (src.startsWith('blob:')) {
        URL.revokeObjectURL(src);
      }
    };
  }, [src]);

  return (
    <div className="flex flex-col h-full bg-black text-white">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#1a1a1a] border-b border-gray-800 flex-shrink-0">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-200">
          <Film size={16} className="text-pink-500" />
          <span>Media Player</span>
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-md text-xs text-gray-300 transition-colors border border-gray-700"
        >
          <Upload size={14} />
          <span>Open File</span>
        </button>
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="video/*,.mkv"
          className="hidden"
        />
      </div>
      
      {/* Video Area */}
      <div className="flex-1 relative flex items-center justify-center bg-black overflow-hidden group">
        <video 
          key={src} // Key forces remount when source changes to ensure autoplay works
          src={src} 
          className="w-full h-full object-contain outline-none"
          controls
          autoPlay
        >
          Your browser does not support the video tag.
        </video>
      </div>
    </div>
  );
};