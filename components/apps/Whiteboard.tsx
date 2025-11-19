import React, { useRef, useState, useEffect, useCallback } from 'react';
import { PenTool, Eraser, Download, Trash2, Circle, Sparkles, Loader2, Bot } from 'lucide-react';
import { enhanceSketch } from '../../services/gemini';

interface Point {
  x: number;
  y: number;
}

const COLORS = [
  { id: 'black', value: '#000000' },
  { id: 'red', value: '#ef4444' },
  { id: 'blue', value: '#3b82f6' },
  { id: 'green', value: '#22c55e' },
  { id: 'purple', value: '#a855f7' },
  { id: 'orange', value: '#f97316' },
];

export const Whiteboard: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(3);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [lastPos, setLastPos] = useState<Point | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);

  // RoboGlass Animation Refs
  const roboEl = useRef<HTMLDivElement>(null);
  const roboPos = useRef({ x: 100, y: 100 });
  const roboVel = useRef({ x: 1, y: 0.8 });

  // RoboGlass Animation Loop
  useEffect(() => {
    let animId: number;
    const animate = () => {
      if (roboEl.current && containerRef.current) {
        const parentW = containerRef.current.clientWidth;
        const parentH = containerRef.current.clientHeight;
        const roboW = 80; // Approximate width of the element
        const roboH = 80;

        let { x, y } = roboPos.current;
        let { x: vx, y: vy } = roboVel.current;

        x += vx;
        y += vy;

        // Bounce logic
        if (x <= 0 || x >= parentW - roboW) {
          vx *= -1;
          x = Math.max(0, Math.min(x, parentW - roboW));
        }
        if (y <= 0 || y >= parentH - roboH) {
          vy *= -1;
          y = Math.max(0, Math.min(y, parentH - roboH));
        }

        roboPos.current = { x, y };
        roboVel.current = { x: vx, y: vy };
        
        // Direct DOM update for performance
        roboEl.current.style.transform = `translate(${x}px, ${y}px)`;
      }
      animId = requestAnimationFrame(animate);
    };
    
    // Randomize start direction
    roboVel.current = { 
        x: (Math.random() > 0.5 ? 1 : -1) * (0.5 + Math.random()), 
        y: (Math.random() > 0.5 ? 1 : -1) * (0.5 + Math.random()) 
    };
    
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, []);
  
  // Initialize Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const { width, height } = container.getBoundingClientRect();
      
      // Save current content
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      const tempCtx = tempCanvas.getContext('2d');
      if (tempCtx) tempCtx.drawImage(canvas, 0, 0);

      canvas.width = width;
      canvas.height = height;
      
      // Restore content
      ctx.drawImage(tempCanvas, 0, 0);
      
      // Reset context properties
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Note: We DO NOT fill with white here anymore, so RoboGlass is visible behind
    
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  const getMousePos = (e: React.MouseEvent | MouseEvent): Point => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent) => {
    if (isEnhancing) return;
    setIsDrawing(true);
    const pos = getMousePos(e);
    setLastPos(pos);
    draw(e, pos);
  };

  const draw = useCallback((e: React.MouseEvent, startPoint?: Point) => {
    if ((!isDrawing && !startPoint) || isEnhancing) return;
    if (!canvasRef.current) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const currentPos = getMousePos(e);
    const start = startPoint || lastPos || currentPos;

    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(currentPos.x, currentPos.y);
    ctx.strokeStyle = color; // For eraser, color doesn't matter with destination-out
    ctx.lineWidth = brushSize;
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over'; // Reset

    setLastPos(currentPos);
  }, [isDrawing, lastPos, color, brushSize, tool, isEnhancing]);

  const stopDrawing = () => {
    setIsDrawing(false);
    setLastPos(null);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  // Helper to flatten transparent canvas onto white background for export/AI
  const getCanvasWithBackground = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const ctx = tempCanvas.getContext('2d');
    if (!ctx) return null;

    // Fill white
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
    // Draw original
    ctx.drawImage(canvas, 0, 0);
    
    return tempCanvas.toDataURL('image/png');
  };

  const downloadImage = () => {
    const dataUrl = getCanvasWithBackground();
    if (!dataUrl) return;
    
    const link = document.createElement('a');
    link.download = `drawing-${Date.now()}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAiEnhance = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isEnhancing) return;

    setIsEnhancing(true);
    try {
      // Use the composited white-background image for the AI
      const base64 = getCanvasWithBackground();
      if (!base64) throw new Error("Failed to get canvas data");

      const enhancedImageBase64 = await enhanceSketch(base64);

      const img = new Image();
      img.onload = () => {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // For the result, we want it opaque to cover the old drawing, 
          // but maybe we want to keep transparency? 
          // Usually AI returns a full rectangular image.
          // Let's clear and draw the result.
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
        setIsEnhancing(false);
      };
      img.src = enhancedImageBase64;

    } catch (error) {
      console.error("Failed to enhance:", error);
      alert("Could not enhance the drawing. Check your API key.");
      setIsEnhancing(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-100 relative">
      {/* Toolbar */}
      <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 shadow-sm z-20 relative">
        
        {/* Tools */}
        <div className="flex items-center gap-4">
          <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
            <button
              onClick={() => setTool('pen')}
              disabled={isEnhancing}
              className={`p-2 rounded-md transition-all ${tool === 'pen' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              title="Pen"
            >
              <PenTool size={18} />
            </button>
            <button
              onClick={() => setTool('eraser')}
              disabled={isEnhancing}
              className={`p-2 rounded-md transition-all ${tool === 'eraser' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              title="Eraser"
            >
              <Eraser size={18} />
            </button>
          </div>

          <div className="w-px h-6 bg-gray-300 mx-2" />

          {/* Colors */}
          <div className="flex items-center gap-2">
            {COLORS.map((c) => (
              <button
                key={c.id}
                disabled={isEnhancing}
                onClick={() => { setColor(c.value); setTool('pen'); }}
                className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${color === c.value && tool === 'pen' ? 'border-gray-900 scale-110' : 'border-transparent'}`}
                style={{ backgroundColor: c.value }}
                title={c.id}
              />
            ))}
          </div>

          <div className="w-px h-6 bg-gray-300 mx-2" />

          {/* Brush Size */}
          <div className="flex items-center gap-2">
            <Circle size={8} className="text-gray-400" />
            <input
              type="range"
              min="1"
              max="20"
              value={brushSize}
              disabled={isEnhancing}
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="w-24 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gray-600"
            />
            <Circle size={16} className="text-gray-400" />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleAiEnhance}
            disabled={isEnhancing}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all 
              ${isEnhancing ? 'bg-purple-100 text-purple-400 cursor-wait' : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-md hover:scale-105 active:scale-95'}`}
            title="AI Shaper: Bolden and Refine"
          >
            {isEnhancing ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            <span>{isEnhancing ? 'Refining...' : 'AI Shaper'}</span>
          </button>

          <div className="w-px h-6 bg-gray-300 mx-1" />

          <button
            onClick={clearCanvas}
            disabled={isEnhancing}
            className="p-2 text-gray-500 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors"
            title="Clear All"
          >
            <Trash2 size={18} />
          </button>
          
          <button
            onClick={downloadImage}
            disabled={isEnhancing}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors bg-blue-50 text-blue-600 hover:bg-blue-100"
            title="Download Image"
          >
            <Download size={16} />
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div 
        ref={containerRef}
        className="flex-1 relative overflow-hidden cursor-crosshair bg-white shadow-inner"
      >
        {/* RoboGlass Background Asset */}
        <div 
          ref={roboEl}
          className="absolute pointer-events-none select-none z-0 flex flex-col items-center opacity-20 text-blue-500"
          style={{ transform: 'translate(100px, 100px)', willChange: 'transform' }}
        >
           <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-1 backdrop-blur-md border border-blue-200 shadow-lg">
             <Bot size={40} />
           </div>
           <span className="font-bold text-sm tracking-widest text-blue-300">ROBOGLASS</span>
        </div>

        {isEnhancing && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-30 flex flex-col items-center justify-center text-purple-600">
            <Loader2 size={48} className="animate-spin mb-2" />
            <span className="font-semibold animate-pulse">AI is refining your masterpiece...</span>
          </div>
        )}
        
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={(e) => draw(e)}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          className="block touch-none absolute inset-0 z-10"
        />
      </div>
    </div>
  );
};
