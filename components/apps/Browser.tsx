import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, ArrowRight, RotateCw, Home, Search, Star, MoreVertical, Plus, X, Lock, Globe, AlertCircle, ShieldAlert } from 'lucide-react';

interface Tab {
  id: number;
  title: string;
  url: string;
  history: string[];
  historyIndex: number;
  isLoading: boolean;
}

const HOMEPAGE = 'browser://newtab';

export const Browser: React.FC = () => {
  const [tabs, setTabs] = useState<Tab[]>([
    { id: 1, title: 'New Tab', url: HOMEPAGE, history: [HOMEPAGE], historyIndex: 0, isLoading: false }
  ]);
  const [activeTabId, setActiveTabId] = useState(1);
  const [addressBar, setAddressBar] = useState('');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  useEffect(() => {
    setAddressBar(activeTab.url === HOMEPAGE ? '' : activeTab.url);
  }, [activeTab.url, activeTabId]);

  const updateTab = (id: number, updates: Partial<Tab>) => {
    setTabs(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const navigate = (url: string) => {
    let finalUrl = url;
    
    if (!url) return;

    // Handle search queries vs URLs
    if (!url.includes('.') && !url.includes('://') && url !== HOMEPAGE) {
      finalUrl = `https://www.google.com/search?q=${encodeURIComponent(url)}`;
    } else if (!url.startsWith('http') && url !== HOMEPAGE) {
      finalUrl = `https://${url}`;
    }

    const newHistory = activeTab.history.slice(0, activeTab.historyIndex + 1);
    newHistory.push(finalUrl);

    updateTab(activeTabId, {
      url: finalUrl,
      title: finalUrl === HOMEPAGE ? 'New Tab' : finalUrl.replace('https://', '').split('/')[0].replace('www.', ''),
      history: newHistory,
      historyIndex: newHistory.length - 1,
      isLoading: true
    });
  };

  const handleBack = () => {
    if (activeTab.historyIndex > 0) {
      const newIndex = activeTab.historyIndex - 1;
      const newUrl = activeTab.history[newIndex];
      updateTab(activeTabId, {
        historyIndex: newIndex,
        url: newUrl,
        title: newUrl === HOMEPAGE ? 'New Tab' : newUrl.replace('https://', '').split('/')[0].replace('www.', '')
      });
    }
  };

  const handleForward = () => {
    if (activeTab.historyIndex < activeTab.history.length - 1) {
      const newIndex = activeTab.historyIndex + 1;
      const newUrl = activeTab.history[newIndex];
      updateTab(activeTabId, {
        historyIndex: newIndex,
        url: newUrl,
        title: newUrl === HOMEPAGE ? 'New Tab' : newUrl.replace('https://', '').split('/')[0].replace('www.', '')
      });
    }
  };

  const handleRefresh = () => {
    updateTab(activeTabId, { isLoading: true });
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src;
    }
    setTimeout(() => updateTab(activeTabId, { isLoading: false }), 1000);
  };

  const addNewTab = () => {
    const newId = Math.max(...tabs.map(t => t.id), 0) + 1;
    const newTab: Tab = {
      id: newId,
      title: 'New Tab',
      url: HOMEPAGE,
      history: [HOMEPAGE],
      historyIndex: 0,
      isLoading: false
    };
    setTabs([...tabs, newTab]);
    setActiveTabId(newId);
  };

  const closeTab = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (tabs.length === 1) {
      navigate(HOMEPAGE);
      return;
    }
    
    const newTabs = tabs.filter(t => t.id !== id);
    setTabs(newTabs);
    if (activeTabId === id) {
      setActiveTabId(newTabs[newTabs.length - 1].id);
    }
  };

  const handleIframeLoad = () => {
    updateTab(activeTabId, { isLoading: false });
  };

  // Renders the main content area
  const renderContent = () => {
    if (activeTab.url === HOMEPAGE) {
      return (
        <div className="flex flex-col items-center justify-center h-full bg-white animate-in fade-in duration-300">
          <div className="flex flex-col items-center w-full max-w-2xl px-4 -mt-20">
            <div className="mb-8 select-none">
              <span className="text-[5rem] font-bold tracking-tighter text-gray-800">
                <span className="text-blue-500">G</span>
                <span className="text-red-500">o</span>
                <span className="text-yellow-500">o</span>
                <span className="text-blue-500">g</span>
                <span className="text-green-500">l</span>
                <span className="text-red-500">e</span>
              </span>
            </div>
            
            <div className="w-full relative group">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input 
                type="text"
                className="w-full py-3.5 pl-12 pr-12 rounded-full border border-gray-200 hover:shadow-md focus:shadow-md focus:outline-none focus:border-gray-300 transition-all shadow-sm text-gray-700"
                placeholder="Search Google or type a URL"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    navigate(e.currentTarget.value);
                  }
                }}
              />
            </div>

            <div className="grid grid-cols-4 gap-4 mt-8 w-full max-w-lg">
              {[
                { name: 'Wikipedia', url: 'https://en.m.wikipedia.org', icon: 'W' },
                { name: 'GitHub', url: 'https://github.com', icon: 'G' },
                { name: 'YouTube', url: 'https://youtube.com', icon: 'Y' },
                { name: 'News', url: 'https://cnn.com', icon: 'N' },
              ].map((site) => (
                <button 
                  key={site.name}
                  onClick={() => navigate(site.url)}
                  className="flex flex-col items-center gap-2 p-2 rounded-lg hover:bg-gray-100 transition-colors group"
                >
                  <div className="w-12 h-12 rounded-full bg-gray-100 group-hover:bg-white flex items-center justify-center text-xl font-bold text-gray-700 shadow-sm border border-gray-200">
                    {site.icon}
                  </div>
                  <span className="text-xs text-gray-700 font-medium">{site.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // Mock Search Results for Google Search URLs (since we can't iframe Google)
    if (activeTab.url.startsWith('https://www.google.com/search')) {
        const query = decodeURIComponent(activeTab.url.split('q=')[1]?.split('&')[0] || '').replace(/\+/g, ' ');
        return (
            <div className="h-full w-full bg-white overflow-y-auto p-6">
                 <div className="flex items-center gap-4 mb-6 border-b pb-4">
                    <div className="text-xl font-bold select-none"><span className="text-blue-600">G</span><span className="text-red-500">o</span><span className="text-yellow-500">o</span><span className="text-blue-500">g</span><span className="text-green-500">l</span><span className="text-red-500">e</span></div>
                    <div className="flex-1 bg-white shadow-sm border rounded-full px-4 py-2 text-sm text-gray-700">{query}</div>
                 </div>
                 <div className="max-w-3xl space-y-8">
                     <div className="text-sm text-gray-500">About {Math.floor(Math.random() * 10000000)} results (0.42 seconds)</div>
                     
                     {/* Mock Result 1 */}
                     <div>
                         <div className="text-sm text-gray-800 flex items-center gap-1">
                             <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-xs">W</div>
                             <span>https://en.wikipedia.org › wiki › {query}</span>
                         </div>
                         <button onClick={() => navigate(`https://en.m.wikipedia.org/wiki/${query}`)} className="text-xl text-blue-800 hover:underline font-medium block mt-1 text-left">
                             {query.charAt(0).toUpperCase() + query.slice(1)} - Wikipedia
                         </button>
                         <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                             {query} is a common search term that refers to various concepts depending on context. Wikipedia offers free, reliable information about {query}.
                         </p>
                     </div>

                     {/* Mock Result 2 */}
                     <div>
                         <div className="text-sm text-gray-800 flex items-center gap-1">
                             <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-xs">D</div>
                             <span>https://www.dictionary.com › browse › {query}</span>
                         </div>
                         <div className="text-xl text-blue-800 hover:underline font-medium block mt-1 cursor-pointer">
                             Definition of {query} | Dictionary.com
                         </div>
                         <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                             The world's leading online dictionary: English definitions, synonyms, word origins, example sentences, word games, and more.
                         </p>
                     </div>
                 </div>
            </div>
        );
    }

    // Standard Iframe display
    return (
      <div className="relative h-full w-full bg-white">
         {activeTab.isLoading && (
             <div className="absolute top-0 left-0 right-0 h-0.5 bg-blue-100 overflow-hidden z-20">
                 <div className="h-full bg-blue-500 animate-progress w-1/3"></div>
             </div>
         )}
         
         {/* Security Warning Overlay for likely X-Frame-Options blockers */}
         {['google.com', 'facebook.com', 'twitter.com', 'reddit.com', 'instagram.com'].some(d => activeTab.url.includes(d)) && !activeTab.url.includes('/embed/') && !activeTab.url.includes('/search') && (
             <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
                 <div className="text-center max-w-md p-6">
                     <ShieldAlert className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                     <h3 className="text-lg font-semibold text-gray-800 mb-2">Content Blocked</h3>
                     <p className="text-gray-500 text-sm mb-4">
                         This website ({activeTab.url}) prevents being displayed inside a virtual window for security reasons (X-Frame-Options).
                     </p>
                     <a 
                        href={activeTab.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 inline-flex items-center gap-2"
                     >
                         Open in New Tab <ArrowRight size={14} />
                     </a>
                 </div>
             </div>
         )}
         
         <iframe 
            ref={iframeRef}
            src={activeTab.url} 
            className="w-full h-full border-0 bg-white"
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-presentation"
            onLoad={handleIframeLoad}
            title={activeTab.title}
         />
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#dfe3e7]">
      {/* Tab Bar */}
      <div className="flex items-center pt-2 px-2 gap-1 overflow-x-auto no-scrollbar select-none">
         {tabs.map(tab => (
             <div 
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={`
                    group relative flex items-center min-w-[160px] max-w-[240px] h-9 px-3 text-xs rounded-t-lg cursor-default transition-all
                    ${activeTabId === tab.id ? 'bg-white text-gray-800 shadow-sm' : 'bg-transparent text-gray-600 hover:bg-white/40'}
                `}
             >
                 {/* Tab Spinner/Icon */}
                 {tab.isLoading ? (
                     <div className="w-3 h-3 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mr-2"></div>
                 ) : (
                    <Globe size={12} className="mr-2 text-gray-400" />
                 )}
                 
                 <span className="flex-1 truncate mr-4 font-medium">{tab.title}</span>
                 
                 <button 
                    onClick={(e) => closeTab(e, tab.id)}
                    className={`absolute right-2 p-0.5 rounded-full hover:bg-gray-200 opacity-0 group-hover:opacity-100 transition-opacity ${activeTabId === tab.id ? 'opacity-100' : ''}`}
                 >
                     <X size={12} />
                 </button>
             </div>
         ))}
         <button 
            onClick={addNewTab}
            className="p-1.5 rounded-full hover:bg-white/40 text-gray-600 ml-1 transition-colors"
         >
             <Plus size={16} />
         </button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-2 p-2 bg-white border-b border-gray-200 shadow-sm z-20">
         <div className="flex items-center gap-1">
             <button onClick={handleBack} disabled={activeTab.historyIndex <= 0} className="p-1.5 rounded-full hover:bg-gray-100 text-gray-600 disabled:opacity-30">
                 <ArrowLeft size={16} />
             </button>
             <button onClick={handleForward} disabled={activeTab.historyIndex >= activeTab.history.length - 1} className="p-1.5 rounded-full hover:bg-gray-100 text-gray-600 disabled:opacity-30">
                 <ArrowRight size={16} />
             </button>
             <button onClick={handleRefresh} className="p-1.5 rounded-full hover:bg-gray-100 text-gray-600">
                 <RotateCw size={14} />
             </button>
             <button onClick={() => navigate(HOMEPAGE)} className="p-1.5 rounded-full hover:bg-gray-100 text-gray-600">
                 <Home size={16} />
             </button>
         </div>

         {/* Omnibox */}
         <form 
            className="flex-1 relative"
            onSubmit={(e) => {
                e.preventDefault();
                navigate(addressBar);
            }}
         >
             <div className={`absolute left-3 top-1/2 -translate-y-1/2 ${activeTab.url.startsWith('https') ? 'text-green-600' : 'text-gray-400'}`}>
                 {activeTab.url === HOMEPAGE ? <Search size={14} /> : <Lock size={12} />}
             </div>
             <input 
                type="text" 
                value={addressBar}
                onChange={(e) => setAddressBar(e.target.value)}
                onFocus={(e) => e.target.select()}
                className="w-full h-8 pl-9 pr-8 bg-gray-100 border-transparent rounded-full text-sm text-gray-700 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                placeholder="Search Google or type a URL"
             />
             <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-yellow-400">
                 <Star size={14} />
             </button>
         </form>

         <div className="flex items-center gap-1">
             <div className="w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-bold">
                 U
             </div>
             <button className="p-1.5 rounded-full hover:bg-gray-100 text-gray-600">
                 <MoreVertical size={16} />
             </button>
         </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative">
        {renderContent()}
      </div>
      
      <style>{`
        .animate-progress {
            animation: progress 2s infinite ease-in-out;
        }
        @keyframes progress {
            0% { left: -40%; }
            100% { left: 140%; }
        }
      `}</style>
    </div>
  );
};