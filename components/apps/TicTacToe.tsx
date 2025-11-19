import React, { useState } from 'react';
import { RefreshCw, Trophy } from 'lucide-react';

type Player = 'X' | 'O' | null;

export const TicTacToe: React.FC = () => {
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState<Player | 'Draw' | null>(null);

  const checkWinner = (squares: Player[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
      [0, 4, 8], [2, 4, 6]             // diagonals
    ];

    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return squares.every(Boolean) ? 'Draw' : null;
  };

  const handleClick = (index: number) => {
    if (board[index] || winner) return;

    const newBoard = [...board];
    newBoard[index] = isXNext ? 'X' : 'O';
    setBoard(newBoard);
    
    const gameWinner = checkWinner(newBoard);
    if (gameWinner) {
      setWinner(gameWinner);
    } else {
      setIsXNext(!isXNext);
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
  };

  return (
    <div className="h-full w-full bg-gradient-to-br from-indigo-50 to-blue-100 flex flex-col items-center justify-center p-4">
      {/* Status Header */}
      <div className="mb-6 bg-white/60 backdrop-blur-sm px-6 py-3 rounded-2xl shadow-sm border border-white/50 flex items-center gap-3">
        {winner ? (
          <div className="flex items-center gap-2 text-xl font-bold text-gray-800">
            {winner === 'Draw' ? (
              <span>It's a Draw!</span>
            ) : (
              <>
                <Trophy className="text-yellow-500" />
                <span className={winner === 'X' ? 'text-blue-500' : 'text-pink-500'}>
                  Player {winner} Wins!
                </span>
              </>
            )}
          </div>
        ) : (
          <div className="text-lg font-medium text-gray-600 flex items-center gap-2">
            <span>Turn:</span>
            <span className={`font-bold text-xl ${isXNext ? 'text-blue-500' : 'text-pink-500'}`}>
              {isXNext ? 'X' : 'O'}
            </span>
          </div>
        )}
      </div>

      {/* Game Board */}
      <div className="grid grid-cols-3 gap-2 p-2 bg-white/40 backdrop-blur-md rounded-2xl shadow-xl border border-white/50">
        {board.map((cell, i) => (
          <button
            key={i}
            onClick={() => handleClick(i)}
            disabled={!!cell || !!winner}
            className={`
              w-20 h-20 sm:w-24 sm:h-24 rounded-xl text-4xl font-bold flex items-center justify-center transition-all duration-200
              ${!cell && !winner ? 'hover:bg-white/50 active:scale-95' : ''}
              ${cell === 'X' ? 'text-blue-500 bg-blue-50/50' : cell === 'O' ? 'text-pink-500 bg-pink-50/50' : 'bg-white/30'}
            `}
          >
            <span className={`transform transition-all duration-300 ${cell ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}>
              {cell}
            </span>
          </button>
        ))}
      </div>

      {/* Reset Button */}
      <button
        onClick={resetGame}
        className="mt-8 flex items-center gap-2 px-5 py-2.5 bg-white text-gray-700 rounded-full shadow-md hover:shadow-lg hover:bg-gray-50 transition-all active:scale-95 font-medium text-sm"
      >
        <RefreshCw size={16} />
        Restart Game
      </button>
    </div>
  );
};