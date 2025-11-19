import React, { useState } from 'react';

export const Notepad: React.FC = () => {
  const [text, setText] = useState("Welcome to GlassOS!\n\nThis is a simple draggable window implementation using React and Tailwind CSS.\n\nTry opening the Gemini Assistant to chat with AI.");

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center gap-2 px-2 py-1 border-b border-gray-100 bg-gray-50 text-xs text-gray-600">
        <button className="hover:bg-gray-200 px-2 py-1 rounded">File</button>
        <button className="hover:bg-gray-200 px-2 py-1 rounded">Edit</button>
        <button className="hover:bg-gray-200 px-2 py-1 rounded">View</button>
      </div>
      <textarea
        className="flex-1 w-full h-full resize-none p-4 outline-none text-gray-700 font-mono text-sm leading-6 bg-white"
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
      />
      <div className="h-6 bg-gray-50 border-t border-gray-100 flex items-center px-3 text-[10px] text-gray-400 justify-between">
        <span>UTF-8</span>
        <span>{text.length} characters</span>
      </div>
    </div>
  );
};