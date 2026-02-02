import { useState } from 'react';
import { cn } from '../utils/cn';

interface SlotMachineProps {
  onSpin: (bet: number) => void;
  balance: number;
}


const SYMBOLS = ['🍒', '🍋', '🍊', '🍉', '⭐', '7️⃣', '🔔', '💎'];

export function SlotMachine({ onSpin, balance }: SlotMachineProps) {
  const [reels, setReels] = useState<[string[], string[], string[]]>([
    ['🍒', '🍋', '🍊'],
    ['🍉', '⭐', '7️⃣'],
    ['🔔', '💎', '🍒'],
  ]);
  const [spinning, setSpinning] = useState(false);
  const [betAmount, setBetAmount] = useState(10);
  const [lastWin, setLastWin] = useState(0);

  const spinReels = () => {
    if (spinning || balance < betAmount) return;

    setSpinning(true);
    onSpin(betAmount);

    // Simulate spinning animation
    const spinDuration = 2000;
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / spinDuration, 1);
      
      if (progress < 1) {
        // Random symbols during spin
        setReels([
          [SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)], SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)], SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]],
          [SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)], SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)], SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]],
          [SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)], SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)], SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]],
        ]);
        requestAnimationFrame(animate);
      } else {
        // Final result
        const finalReels: [string[], string[], string[]] = [
          [SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)], SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)], SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]],
          [SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)], SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)], SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]],
          [SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)], SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)], SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]],
        ];
        
        setReels(finalReels);
        
        // Calculate win
        const win = calculateWin(finalReels, betAmount);
        setLastWin(win);

        // Баланс обновляется в App через onSpin
        setSpinning(false);
      }
    };
    
    animate();
  };

  const calculateWin = (reels: [string[], string[], string[]], bet: number): number => {
    const centerRow = [reels[0][1], reels[1][1], reels[2][1]];
    
    // Check for three identical symbols
    if (centerRow[0] === centerRow[1] && centerRow[1] === centerRow[2]) {
      const symbolValue: Record<string, number> = {
        '💎': 10,
        '7️⃣': 8,
        '⭐': 6,
        '🔔': 5,
        '🍉': 4,
        '🍊': 3,
        '🍋': 2,
        '🍒': 2,
      };
      return bet * (symbolValue[centerRow[0]] || 2);
    }
    
    // Check for two identical symbols
    if (centerRow[0] === centerRow[1] || centerRow[1] === centerRow[2] || centerRow[0] === centerRow[2]) {
      return bet * 1.5;
    }
    
    return 0;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gray-800 rounded-2xl p-6">
        {/* Slot Machine Display */}
        <div className="bg-gray-900 rounded-xl p-6 mb-6 border-4 border-gray-700">
          <div className="grid grid-cols-3 gap-4">
            {reels.map((reel, reelIndex) => (
              <div key={reelIndex} className="bg-gray-800 rounded-lg p-4">
                <div className="space-y-2">
                  {reel.map((symbol, symbolIndex) => (
                    <div
                      key={symbolIndex}
                      className={cn(
                        "h-20 flex items-center justify-center text-4xl bg-gray-900 rounded-lg border-2",
                        symbolIndex === 1 ? "border-white" : "border-gray-700",
                        spinning && "animate-pulse"
                      )}
                    >
                      {symbol}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          
          {/* Payline indicator */}
          <div className="flex justify-center mt-4">
            <div className="bg-white h-1 w-48 rounded-full"></div>
          </div>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-gray-400 block mb-2">Ставка</label>
              <div className="flex gap-2 flex-wrap">
                {[1, 5, 10, 50, 100].map((amount) => (
                  <button
                    key={amount}
                    onClick={() => setBetAmount(amount)}
                    className={cn(
                      "px-4 py-2 rounded-lg font-bold transition-colors",
                      betAmount === amount
                        ? "bg-white text-black"
                        : "bg-gray-700 hover:bg-gray-600"
                    )}
                  >
                    ${amount}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-gray-400 block mb-2">Баланс</label>
              <div className="text-2xl font-bold">${balance}</div>
            </div>
          </div>

          {/* Spin Button - moved down to avoid overlapping */}
          <div className="flex flex-col items-center justify-end space-y-4">
            <button
              onClick={spinReels}
              disabled={spinning || balance < betAmount}
              className={cn(
                "w-32 h-32 rounded-full text-xl font-bold transition-all",
                spinning
                  ? "bg-gray-600 cursor-not-allowed"
                  : "bg-gradient-to-br from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 active:scale-95"
              )}
            >
              {spinning ? (
                <div className="animate-spin">🎰</div>
              ) : (
                <>
                  <div className="text-4xl mb-2">🎰</div>
                  КРУТИТЬ
                </>
              )}
            </button>
            <div className="text-sm text-gray-400 text-center">
              Нажмите, чтобы вращать
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-gray-400 block mb-2">Последний выигрыш</label>
              <div className={cn(
                "text-2xl font-bold",
                lastWin > 0 ? "text-green-400" : "text-red-400"
              )}>
                {lastWin > 0 ? `+$${lastWin}` : `-$${betAmount}`}
              </div>
            </div>
            <div>
              <label className="text-gray-400 block mb-2">Таблица выплат</label>
              <div className="text-sm text-gray-400">
                💎💎💎 = x10 | 7️⃣7️⃣7️⃣ = x8 | ⭐⭐⭐ = x6
              </div>
            </div>
          </div>
        </div>

        {/* Quick Bet Buttons */}
        <div className="mt-10 flex flex-wrap gap-2 justify-center">
          <button
            onClick={() => setBetAmount(1)}
            className="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600"
          >
            Мин: $1
          </button>
          <button
            onClick={() => setBetAmount(Math.floor(balance / 2))}
            className="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600"
          >
            Половина
          </button>
          <button
            onClick={() => setBetAmount(balance)}
            className="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600"
          >
            Макс
          </button>
          <button
            onClick={spinReels}
            disabled={spinning}
            className="px-6 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200"
          >
            Авто-спин
          </button>
        </div>
      </div>

      {/* Game Info */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-xl p-4">
          <div className="text-gray-400">Макс выигрыш</div>
          <div className="text-2xl font-bold text-green-400">x10</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4">
          <div className="text-gray-400">Символы</div>
          <div className="text-2xl font-bold">8</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4">
          <div className="text-gray-400">Спины</div>
          <div className="text-2xl font-bold">∞</div>
        </div>
      </div>
    </div>
  );
}