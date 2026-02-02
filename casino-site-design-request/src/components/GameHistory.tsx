import { cn } from '../utils/cn';

interface GameResult {
  id: number;
  game: string;
  bet: number;
  win: number;
  timestamp: string;
}

interface GameHistoryProps {
  history: GameResult[];
}

export function GameHistory({ history }: GameHistoryProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">История игр</h2>
        <p className="text-gray-400">Отслеживайте ваши ставки и выигрыши</p>
      </div>

      <div className="overflow-x-auto max-w-full">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Игра</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Ставка</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Выигрыш</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Время</th>
              <th className="text-left py-4 px-4 text-gray-400 font-semibold">Результат</th>
            </tr>
          </thead>
          <tbody>
            {history.map((game) => (
              <tr key={game.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center">
                      {game.game === 'Slot Machine' && '🎰'}
                      {game.game === 'Blackjack' && '🃏'}
                      {game.game === 'Roulette' && '🎡'}
                      {game.game === 'Poker' && '♠️'}
                    </div>
                    <span className="font-medium">{game.game}</span>
                  </div>
                </td>
                <td className="py-4 px-4 font-bold">${game.bet}</td>
                <td className="py-4 px-4">
                  <span className={cn(
                    "font-bold",
                    game.win > 0 ? "text-green-400" : "text-red-400"
                  )}>
                    ${game.win}
                  </span>
                </td>
                <td className="py-4 px-4 text-gray-400">{game.timestamp}</td>
                <td className="py-4 px-4">
                  <div className={cn(
                    "inline-flex px-3 py-1 rounded-full text-xs font-bold",
                    game.win > game.bet ? "bg-green-900/30 text-green-400" :
                    game.win > 0 ? "bg-yellow-900/30 text-yellow-400" :
                    "bg-red-900/30 text-red-400"
                  )}>
                    {game.win > game.bet ? "Большой выигрыш" :
                     game.win > 0 ? "Выигрыш" : "Проигрыш"}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
        <div className="bg-gray-800 rounded-xl p-4">
          <div className="text-gray-400 text-sm">Всего игр</div>
          <div className="text-2xl font-bold">{history.length}</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4">
          <div className="text-gray-400 text-sm">Общий выигрыш</div>
          <div className="text-2xl font-bold text-green-400">
            ${history.reduce((sum, game) => sum + game.win, 0)}
          </div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4">
          <div className="text-gray-400 text-sm">Соотношение побед</div>
          <div className="text-2xl font-bold">
            {((history.filter(g => g.win > 0).length / history.length) * 100).toFixed(1)}%
          </div>
        </div>
      </div>
    </div>
  );
}