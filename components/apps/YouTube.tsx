import React, { useState } from 'react';
import { Search, Home, ArrowLeft, Youtube, MoreVertical } from 'lucide-react';

const RECOMMENDED_VIDEOS = [
  { id: 'jfKfPfyJRdk', title: 'lofi hip hop radio - beats to relax/study to', channel: 'Lofi Girl', views: '66M views', time: 'LIVE' },
  { id: 'LXb3EKWsInQ', title: 'COSTA RICA IN 4K 60fps HDR (ULTRA HD)', channel: 'Jacob + Katie Schwarz', views: '102M views', time: '5:14' },
  { id: 'tPEE9ZwTmy0', title: 'Shortest Video on Youtube', channel: 'My Name is A', views: '44M views', time: '0:13' },
  { id: 'M7fi_IBhCGE', title: 'Google Gemini AI Explained', channel: 'Google', views: '1.2M views', time: '12:30' },
  { id: 'linlz7-Pnvw', title: 'Relaxing Rain Sounds for Sleep', channel: 'Stardust Vibes', views: '18M views', time: '3:00:00' },
  { id: 'aqz-KE-bpKQ', title: 'Big Buck Bunny', channel: 'Blender Foundation', views: '12M views', time: '9:56' }
];

export const YouTube: React.FC = () => {
  const [currentVideoId, setCurrentVideoId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    // Basic URL parsing to support pasting YouTube links
    let id = searchQuery;
    if (searchQuery.includes('v=')) {
      id = searchQuery.split('v=')[1].split('&')[0];
    } else if (searchQuery.includes('youtu.be/')) {
      id = searchQuery.split('youtu.be/')[1].split('?')[0];
    }
    
    // If it's just a keyword, in a real app we'd search API. 
    // Here we'll just assume it's an ID if it looks like one, or alert.
    if (id.length === 11) {
      setCurrentVideoId(id);
      setSearchQuery('');
    } else {
        // Fallback mock search - if text matches our mock data
        const found = RECOMMENDED_VIDEOS.find(v => v.title.toLowerCase().includes(searchQuery.toLowerCase()));
        if (found) {
            setCurrentVideoId(found.id);
            setSearchQuery('');
        } else {
            alert("For this demo, please paste a valid YouTube URL (e.g., youtube.com/watch?v=ID) or click a recommended video.");
        }
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="h-14 border-b border-gray-200 flex items-center px-4 justify-between flex-shrink-0 bg-white/95 backdrop-blur-sm z-10">
        <div className="flex items-center gap-4">
            {currentVideoId && (
                <button 
                    onClick={() => setCurrentVideoId(null)}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <ArrowLeft size={20} className="text-gray-700" />
                </button>
            )}
            <div 
                className="flex items-center gap-1 cursor-pointer"
                onClick={() => setCurrentVideoId(null)}
            >
                <div className="w-8 h-6 bg-red-600 rounded-lg flex items-center justify-center">
                    <div className="w-0 h-0 border-t-[4px] border-t-transparent border-l-[8px] border-l-white border-b-[4px] border-b-transparent ml-0.5"></div>
                </div>
                <span className="font-bold text-lg tracking-tighter text-gray-800 hidden sm:block">YouTube</span>
            </div>
        </div>

        <form onSubmit={handleSearch} className="flex-1 max-w-lg mx-4 relative">
            <input 
                type="text" 
                placeholder="Paste YouTube URL..." 
                className="w-full bg-gray-100 border border-gray-300 rounded-full py-2 pl-4 pr-12 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder-gray-500 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="absolute right-0 top-0 h-full px-4 bg-gray-100 border-l border-gray-300 rounded-r-full hover:bg-gray-200 text-gray-600">
                <Search size={18} />
            </button>
        </form>

        <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
            U
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        {currentVideoId ? (
            <div className="flex flex-col h-full">
                <div className="w-full aspect-video bg-black">
                    <iframe 
                        width="100%" 
                        height="100%" 
                        src={`https://www.youtube.com/embed/${currentVideoId}?autoplay=1`} 
                        title="YouTube video player" 
                        frameBorder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                        allowFullScreen
                    ></iframe>
                </div>
                <div className="p-4 bg-white flex-1">
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">Playing Video</h2>
                    <div className="flex items-center gap-4 border-t border-gray-100 pt-4 mt-2">
                        <div className="w-10 h-10 rounded-full bg-gray-300"></div>
                        <div>
                            <div className="font-medium text-gray-900">Channel Name</div>
                            <div className="text-sm text-gray-500">1.2M subscribers</div>
                        </div>
                        <button className="ml-auto bg-black text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-800">Subscribe</button>
                    </div>
                </div>
            </div>
        ) : (
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {RECOMMENDED_VIDEOS.map((video) => (
                    <div 
                        key={video.id} 
                        className="cursor-pointer group"
                        onClick={() => setCurrentVideoId(video.id)}
                    >
                        <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-200 mb-3">
                            <img 
                                src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`} 
                                alt={video.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            />
                            <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-medium">
                                {video.time}
                            </span>
                        </div>
                        <div className="flex gap-3 px-1">
                            <div className="w-9 h-9 rounded-full bg-gray-300 flex-shrink-0" />
                            <div>
                                <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1 line-clamp-2 group-hover:text-blue-600">
                                    {video.title}
                                </h3>
                                <div className="text-xs text-gray-600">
                                    <div>{video.channel}</div>
                                    <div>{video.views} • 1 day ago</div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};