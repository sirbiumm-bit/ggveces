import { useState } from 'react';
import { cn } from '../utils/cn';

interface CasinoGamesProps {
  onBet: (amount: number, gameName: string) => any;
  userBalance: number;
}

type Game = {
  id: number;
  name: string;
  icon: string;
  description: string;
  minBet: number;
  maxBet: number;
  popularity: number;
};

const games: Game[] = [
  { id: 1, name: 'Blackjack', icon: '🃏', description: 'Карточная игра против дилера', minBet: 10, maxBet: 1000, popularity: 90 },
  { id: 2, name: 'Roulette', icon: '🎡', description: 'Классическая рулетка с колесом', minBet: 5, maxBet: 500, popularity: 85 },
  { id: 3, name: 'Poker', icon: '♠️', description: 'Техасский холдем', minBet: 50, maxBet: 5000, popularity: 75 },
  { id: 4, name: 'Baccarat', icon: '🎴', description: 'Игра в банкира', minBet: 20, maxBet: 2000, popularity: 70 },
  { id: 5, name: 'Craps', icon: '🎲', description: 'Кости казино', minBet: 5, maxBet: 1000, popularity: 60 },
  { id: 6, name: 'Slot Machine', icon: '🎰', description: 'Классические игровые автоматы', minBet: 1, maxBet: 100, popularity: 95 },
];

export function CasinoGames({ onBet, userBalance }: CasinoGamesProps) {
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [betAmount, setBetAmount] = useState(50);
  const [lastResult, setLastResult] = useState<{ win: number; success: boolean } | null>(null);

  const handleQuickBet = (amount: number) => {
    if (!selectedGame) return;
    if (userBalance < amount) {
      setLastResult({ win: 0, success: false });
      return;
    }
    
    const result = onBet(amount, selectedGame.name);
    if (result) {
      setLastResult({ win: result.winAmount, success: true });
    }
  };

  const handleCustomBet = () => {
    if (!selectedGame) return;
    if (betAmount < selectedGame.minBet || betAmount > selectedGame.maxBet) {
      alert(`Ставка должна быть от ${selectedGame.minBet} до ${selectedGame.maxBet}`);
      return;
    }
    handleQuickBet(betAmount);
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">Казино игры</h2>
        <p className="text-gray-400">Выберите игру и сделайте ставку</p>
      </div>

      {/* Game Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {games.map((game) => (
          <div
            key={game.id}
            onClick={() => setSelectedGame(game)}
            className={cn(
              "bg-gray-800 rounded-xl p-4 cursor-pointer transition-all hover:bg-gray-700 border-2",
              selectedGame?.id === game.id ? "border-white" : "border-transparent"
            )}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="text-3xl">{game.icon}</div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-xs text-gray-400">{game.popularity}%</span>
              </div>
            </div>
            <h3 className="text-xl font-bold mb-2">{game.name}</h3>
            <p className="text-gray-400 text-sm mb-3">{game.description}</p>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Ставка:</span>
              <span className="font-bold">${game.minBet} - ${game.maxBet}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Betting Panel */}
      {selectedGame && (
        <div className="bg-gray-800 rounded-xl p-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="text-4xl">{selectedGame.icon}</div>
              <div>
                <h3 className="text-2xl font-bold">{selectedGame.name}</h3>
                <p className="text-gray-400">{selectedGame.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-gray-400">Доступно:</div>
              <div className="text-2xl font-bold">${userBalance.toLocaleString()}</div>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex flex-col gap-2">
              <label className="text-gray-400">Сумма ставки</label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={selectedGame.minBet}
                  max={selectedGame.maxBet}
                  value={betAmount}
                  onChange={(e) => setBetAmount(parseInt(e.target.value))}
                  className="flex-1"
                />
                <div className="w-32 px-4 py-2 bg-gray-900 rounded-lg text-center font-bold">
                  ${betAmount}
                </div>
              </div>
              <div className="flex justify-between text-sm text-gray-400">
                <span>Мин: ${selectedGame.minBet}</span>
                <span>Макс: ${selectedGame.maxBet}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleQuickBet(selectedGame.minBet)}
                className="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Мин: ${selectedGame.minBet}
              </button>
              <button
                onClick={() => handleQuickBet(50)}
                className="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
              >
                $50
              </button>
              <button
                onClick={() => handleQuickBet(100)}
                className="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
              >
                $100
              </button>
              <button
                onClick={() => handleQuickBet(500)}
                className="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
              >
                $500
              </button>
              <button
                onClick={handleCustomBet}
                className="px-6 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors"
              >
                Сделать ставку
              </button>
            </div>
          </div>

          {lastResult && (
            <div className={cn(
              "mt-4 p-4 rounded-lg text-center font-bold break-words",
              lastResult.success && lastResult.win > 0
                ? "bg-green-900/30 text-green-400"
                : lastResult.success
                ? "bg-yellow-900/30 text-yellow-400"
                : "bg-red-900/30 text-red-400"
            )}>
              {lastResult.success ? (
                lastResult.win > 0 ? (
                  `🎉 Поздравляем! Вы выиграли $${lastResult.win}!`
                ) : (
                  `😔 Ставка проиграна. Попробуйте снова!`
                )
              ) : (
                "Недостаточно средств для ставки"
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}