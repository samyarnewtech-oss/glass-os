import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, Lock, Power, Camera } from 'lucide-react';

interface LoginScreenProps {
  onLogin: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [avatarUrl, setAvatarUrl] = useState('https://api.dicebear.com/9.x/avataaars/svg?seed=Felix');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    
    setIsLoading(true);
    // Simulate authentication delay
    setTimeout(() => {
      onLogin();
    }, 1500);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAvatarUrl(url);
    }
  };

  return (
    <div 
      className="h-screen w-screen bg-cover bg-center flex flex-col items-center justify-center relative overflow-hidden font-sans"
      style={{ 
        backgroundImage: 'url(https://images.unsplash.com/photo-1477346611705-65d1883cee1e?q=80&w=2070&auto=format&fit=crop)' 
      }}
    >
      {/* Blur Overlay */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-md transition-all duration-1000"></div>

      {/* Content Container */}
      <div className="relative z-10 flex flex-col items-center w-full max-w-md p-4 animate-fadeIn">
        
        {/* Clock Section */}
        <div className="mb-12 text-center text-white drop-shadow-lg cursor-default select-none">
          <div className="text-7xl md:text-8xl font-thin tracking-tighter">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
          </div>
          <div className="text-lg md:text-xl font-medium opacity-90 mt-2 tracking-wide">
            {currentTime.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
        </div>

        {/* Login Box */}
        <div className="w-full bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 flex flex-col items-center shadow-2xl ring-1 ring-white/10 transform transition-all hover:scale-[1.01]">
          
          <div className="relative group mb-6">
            <div 
              className="w-28 h-28 rounded-full p-1 bg-gradient-to-tr from-blue-400 to-purple-500 shadow-lg cursor-pointer transition-transform group-hover:scale-105"
              onClick={handleAvatarClick}
            >
               <div className="w-full h-full rounded-full bg-gray-200 overflow-hidden border-2 border-white/50 relative">
                  <img 
                    src={avatarUrl} 
                    alt="User" 
                    className="w-full h-full object-cover"
                  />
                  {/* Overlay hint */}
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera className="text-white/90 w-8 h-8" />
                  </div>
               </div>
            </div>

            {/* Floating Upload Button */}
            <button 
              onClick={handleAvatarClick}
              className="absolute bottom-0 right-0 p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md border border-white/30 rounded-full text-white shadow-lg transition-all hover:scale-110 active:scale-95"
              title="Upload Profile Picture"
            >
              <Camera size={16} />
            </button>
            
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
          </div>

          <h2 className="text-2xl font-semibold text-white mb-6 drop-shadow-sm">Welcome Back</h2>

          <form onSubmit={handleLogin} className="w-full relative">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Password"
              className="w-full bg-black/20 border border-white/10 rounded-xl py-3.5 px-5 text-white placeholder-gray-400 outline-none focus:bg-black/30 focus:border-white/30 focus:ring-2 focus:ring-white/10 transition-all text-center tracking-widest"
              autoFocus
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/80 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <ArrowRight size={18} />
              )}
            </button>
          </form>
          
          <div className="mt-6 flex items-center justify-between w-full px-2">
             <button className="flex items-center gap-2 text-xs text-white/60 hover:text-white transition-colors">
                <Lock size={12} />
                <span>Forgot Password?</span>
             </button>
             <button className="flex items-center gap-2 text-xs text-white/60 hover:text-white transition-colors">
                <Power size={12} />
                <span>Shut Down</span>
             </button>
          </div>
        </div>

      </div>
      
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.8s ease-out forwards;
        }
      `}</style>
    </div>
  );
};