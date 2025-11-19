import React, { useState, useRef, useEffect } from 'react';

interface TerminalLine {
  type: 'input' | 'output';
  content: React.ReactNode;
  path?: string;
}

const FastFetchOutput = () => (
  <div className="flex flex-col sm:flex-row gap-6 font-mono text-sm mt-4 mb-4">
    {/* ASCII Art */}
    <div className="text-blue-400 font-bold leading-tight select-none whitespace-pre hidden sm:block">
      {`
   ________
  /  _____/
 /   \\  ___
 \\    \\_\\  \\
  \\______  /
         \\/
`}
    </div>
    
    {/* System Specs */}
    <div className="flex flex-col justify-center gap-1">
      <div>
        <span className="text-green-400 font-bold">guest</span>
        <span className="text-gray-400">@</span>
        <span className="text-blue-400 font-bold">glassos</span>
      </div>
      <div className="h-px w-full bg-gray-600 my-1"></div>
      
      <div className="grid grid-cols-[100px_1fr] gap-x-2">
        <span className="text-purple-400 font-bold">OS</span>
        <span className="text-gray-200">GlassOS x86_64</span>
        
        <span className="text-purple-400 font-bold">Host</span>
        <span className="text-gray-200">Web Browser Engine</span>
        
        <span className="text-purple-400 font-bold">Kernel</span>
        <span className="text-gray-200">React 19.2.0</span>
        
        <span className="text-purple-400 font-bold">Uptime</span>
        <span className="text-gray-200">{(performance.now() / 60000).toFixed(0)} mins</span>
        
        <span className="text-purple-400 font-bold">Resolution</span>
        <span className="text-gray-200">{window.innerWidth}x{window.innerHeight}</span>
        
        <span className="text-purple-400 font-bold">Theme</span>
        <span className="text-gray-200">Glass Dark (Default)</span>
        
        <span className="text-purple-400 font-bold">Font</span>
        <span className="text-gray-200">Geist Mono / Tailwind Sans</span>
      </div>

      {/* Color Palette */}
      <div className="mt-3 flex gap-2">
        <span className="w-3 h-3 bg-black rounded-full"></span>
        <span className="w-3 h-3 bg-red-500 rounded-full"></span>
        <span className="w-3 h-3 bg-green-500 rounded-full"></span>
        <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
        <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
        <span className="w-3 h-3 bg-purple-500 rounded-full"></span>
        <span className="w-3 h-3 bg-cyan-500 rounded-full"></span>
        <span className="w-3 h-3 bg-white rounded-full"></span>
      </div>
    </div>
  </div>
);

export const Terminal: React.FC = () => {
  const [lines, setLines] = useState<TerminalLine[]>([
    { type: 'output', content: 'GlassOS Shell v1.0.2' },
    { type: 'output', content: 'Copyright (c) 2025 Glass Systems. All rights reserved.' },
    { type: 'output', content: '\nType "help" to see available commands.' }
  ]);
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleCommand = (fullCmd: string) => {
    const trimmedCmd = fullCmd.trim();
    
    // Handle empty command (just new line)
    if (!trimmedCmd) {
        setLines(prev => [...prev, { type: 'input', content: '', path: '~' }]);
        return;
    }

    let cmd = trimmedCmd;
    let isSudo = false;

    // Recursively check for sudo prefix
    while (cmd.startsWith('sudo')) {
        const remaining = cmd.substring(4);
        // If just "sudo" or "sudo " at end, show usage
        if (remaining.length === 0 || remaining.startsWith(' ')) {
             if (remaining.trim().length === 0) {
                setLines(prev => [
                    ...prev, 
                    { type: 'input', content: fullCmd, path: '~' },
                    { type: 'output', content: 'usage: sudo [command]' }
                ]);
                return;
             }
             
             isSudo = true;
             cmd = remaining.trim();
        } else {
             // word starts with sudo but isn't sudo (e.g. "sudoku"), stop checking
             break;
        }
    }

    const args = cmd.split(' ');
    const command = args[0].toLowerCase();
    const rest = args.slice(1).join(' ');
    
    let output: React.ReactNode = '';

    switch (command) {
      case 'help':
        output = 'Available commands:\n  help       Show this help message\n  clear      Clear the terminal screen\n  fastfetch  Display system information\n  ls         List directory contents\n  echo       Display a line of text\n  date       Print system date and time\n  whoami     Print current user\n  cat        Read file contents\n  sudo       Execute a command as another user';
        break;
      case 'clear':
        setLines([]);
        return;
      case 'fastfetch':
      case 'neofetch':
        output = <FastFetchOutput />;
        break;
      case 'echo':
        output = rest;
        break;
      case 'date':
        output = new Date().toString();
        break;
      case 'whoami':
        output = isSudo ? 'root' : 'guest';
        break;
      case 'ls':
        output = 'Documents  Downloads  Pictures  secrets.txt  README.md';
        break;
      case 'cat':
        if (rest === 'README.md') {
          output = '# GlassOS\nA web-based window manager concept.';
        } else if (rest === 'secrets.txt') {
          if (isSudo) {
             output = 'TOP SECRET DATA:\n----------------\n1. The cake is a lie.\n2. Konami code works on the desktop.\n3. You found the Easter egg!';
          } else {
             output = 'Error: Permission denied.';
          }
        } else if (rest) {
          output = `cat: ${rest}: No such file or directory`;
        } else {
          output = 'usage: cat [file]';
        }
        break;
      default:
        output = `bash: ${command}: command not found`;
    }

    const newLines: TerminalLine[] = [
      { type: 'input', content: fullCmd, path: '~' }
    ];

    if (output) {
      newLines.push({ type: 'output', content: output });
    }

    setLines(prev => [...prev, ...newLines]);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCommand(input);
      setInput('');
    }
  };

  // Auto-scroll to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [lines]);

  // Keep focus on input
  const focusInput = () => {
    inputRef.current?.focus();
  };

  return (
    <div 
      className="h-full w-full bg-[#1e1e1e] text-gray-200 font-mono text-sm p-4 overflow-y-auto cursor-text"
      onClick={focusInput}
      ref={containerRef}
    >
      {lines.map((line, i) => (
        <div key={i} className="mb-1 break-words">
          {line.type === 'input' ? (
            <div className="flex flex-wrap gap-x-2">
              <span className="text-green-400 font-bold">guest@glassos</span>
              <span className="text-gray-400">:</span>
              <span className="text-blue-400 font-bold">{line.path}</span>
              <span className="text-gray-400">$</span>
              <span>{line.content}</span>
            </div>
          ) : (
            <div className="whitespace-pre-wrap text-gray-300 ml-2">{line.content}</div>
          )}
        </div>
      ))}
      
      <div className="flex flex-wrap gap-x-2">
        <span className="text-green-400 font-bold">guest@glassos</span>
        <span className="text-gray-400">:</span>
        <span className="text-blue-400 font-bold">~</span>
        <span className="text-gray-400">$</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          className="flex-1 bg-transparent outline-none border-none p-0 m-0 text-gray-200 focus:ring-0 w-full min-w-[50px]"
          autoFocus
          autoComplete="off"
          spellCheck="false"
        />
      </div>
    </div>
  );
};