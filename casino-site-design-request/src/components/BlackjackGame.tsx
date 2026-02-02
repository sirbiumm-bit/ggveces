import { useState, useEffect } from 'react';
import { cn } from '../utils/cn';

interface BlackjackGameProps {
  onBet: (amount: number, gameName: string) => { winAmount: number; newBalance: number } | false;
  userBalance: number;
}

type Card = {
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades';
  rank: string;
  value: number;
};

const SUITS: Card['suit'][] = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

const createDeck = (): Card[] => {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      let value = parseInt(rank) || 10;
      if (rank === 'A') value = 11; // Ace can be 1 or 11
      deck.push({ suit, rank, value });
    }
  }
  return deck;
};

const shuffleDeck = (deck: Card[]): Card[] => {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const getCardValue = (cards: Card[]): number => {
  let total = cards.reduce((sum, card) => sum + card.value, 0);
  let aces = cards.filter(card => card.rank === 'A').length;
  
  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }
  
  return total;
};

const getCardSymbol = (suit: Card['suit']) => {
  switch (suit) {
    case 'hearts': return '♥';
    case 'diamonds': return '♦';
    case 'clubs': return '♣';
    case 'spades': return '♠';
  }
};

const getCardColor = (suit: Card['suit']) => {
  return suit === 'hearts' || suit === 'diamonds' ? 'text-red-400' : 'text-white';
};

export function BlackjackGame({ onBet, userBalance }: BlackjackGameProps) {
  const [deck, setDeck] = useState<Card[]>([]);
  const [playerCards, setPlayerCards] = useState<Card[]>([]);
  const [dealerCards, setDealerCards] = useState<Card[]>([]);
  const [dealerHidden, setDealerHidden] = useState(true);
  const [gameState, setGameState] = useState<'betting' | 'playing' | 'dealer' | 'result'>('betting');
  const [betAmount, setBetAmount] = useState(10);
  const [message, setMessage] = useState('');
  const [playerScore, setPlayerScore] = useState(0);
  const [dealerScore, setDealerScore] = useState(0);
  const [gameHistory, setGameHistory] = useState<{ result: string; bet: number; win: number }[]>([]);
  const [canDouble, setCanDouble] = useState(false);
  const [insuranceOffered, setInsuranceOffered] = useState(false);
  const [insuranceTaken, setInsuranceTaken] = useState(false);
  const [dealerHasAceUp, setDealerHasAceUp] = useState(false);
  const [highlight, setHighlight] = useState<'player' | 'dealer' | null>(null);

  useEffect(() => {
    if (gameState === 'betting') {
      const newDeck = shuffleDeck(createDeck());
      setDeck(newDeck);
    }
  }, [gameState]);

  const placeBet = () => {
    if (userBalance < betAmount) {
      setMessage('Недостаточно средств');
      return;
    }

    const result = onBet(betAmount, 'Blackjack');
    if (!result) return;

    // Deal initial cards
    const newDeck = [...deck];
    const playerInitial = [newDeck.pop()!, newDeck.pop()!];
    const dealerInitial = [newDeck.pop()!, newDeck.pop()!];

    const playerInitialScore = getCardValue(playerInitial);
    const dealerUpCard = dealerInitial[0];
    const dealerUpScore = getCardValue([dealerUpCard]);

    setDeck(newDeck);
    setPlayerCards(playerInitial);
    setDealerCards(dealerInitial);
    setDealerHidden(true);
    setPlayerScore(playerInitialScore);
    setDealerScore(dealerUpScore); // Only show first card
    setGameState('playing');

    const isBlackjack = playerInitialScore === 21 && playerInitial.length === 2;
    const canOfferInsurance = dealerUpCard.rank === 'A';

    setDealerHasAceUp(canOfferInsurance);
    setInsuranceOffered(canOfferInsurance);
    setInsuranceTaken(false);

    setCanDouble(playerInitial.length === 2 && userBalance >= betAmount * 2);
    setHighlight('player');

    if (isBlackjack) {
      setMessage('Blackjack! У вас 21.');
      // сразу передаем ход дилеру
      setTimeout(() => stand(), 350);
      return;
    }

    if (canOfferInsurance) {
      setMessage('У дилера туз. Можно взять страховку.');
      return;
    }

    setMessage('Ваш ход. Хотите взять карту или остаться?');
  };

  const hit = () => {
    if (gameState !== 'playing') return;

    setHighlight('player');

    const newDeck = [...deck];
    const newCard = newDeck.pop()!;
    const newPlayerCards = [...playerCards, newCard];
    const newScore = getCardValue(newPlayerCards);

    setDeck(newDeck);
    setPlayerCards(newPlayerCards);
    setPlayerScore(newScore);

    if (newScore > 21) {
      setGameState('result');
      setMessage('Перебор! Вы проиграли.');
      setGameHistory(prev => [{ result: 'loss', bet: betAmount, win: 0 }, ...prev.slice(0, 4)]);
    } else if (newScore === 21) {
      stand();
    } else {
      setMessage('Еще карту или остаться?');
    }

    setCanDouble(false);
  };

  const stand = () => {
    if (gameState !== 'playing') return;

    setHighlight('dealer');

    setGameState('dealer');
    setDealerHidden(false);
    setDealerScore(getCardValue(dealerCards));

    // Dealer's turn
    const dealerTurn = (cards: Card[]) => {
      let currentCards = [...cards];
      let currentScore = getCardValue(currentCards);
      const newDeck = [...deck];

      while (currentScore < 17) {
        const newCard = newDeck.pop()!;
        currentCards.push(newCard);
        currentScore = getCardValue(currentCards);
      }

      setDeck(newDeck);
      setDealerCards(currentCards);
      setDealerScore(currentScore);

      // Determine winner
      setTimeout(() => {
        const finalPlayerScore = getCardValue(playerCards);
        const finalDealerScore = currentScore;

        const isPlayerBlackjack = finalPlayerScore === 21 && playerCards.length === 2;
        const isDealerBlackjack = finalDealerScore === 21 && currentCards.length === 2;

        let result = '';
        let winMultiplier = 0;

        if (finalPlayerScore > 21) {
          result = 'Игрок перебрал';
          winMultiplier = 0;
        } else if (finalDealerScore > 21) {
          result = 'Дилер перебрал';
          winMultiplier = 2;
        } else if (isPlayerBlackjack && !isDealerBlackjack) {
          result = 'Блэкджек!';
          winMultiplier = 2.5;
        } else if (!isPlayerBlackjack && isDealerBlackjack) {
          result = 'У дилера блэкджек';
          winMultiplier = 0;
        } else if (finalPlayerScore > finalDealerScore) {
          result = 'Игрок выиграл';
          winMultiplier = 2;
        } else if (finalPlayerScore < finalDealerScore) {
          result = 'Дилер выиграл';
          winMultiplier = 0;
        } else {
          result = 'Ничья';
          winMultiplier = 1;
        }

        const winAmount = Math.floor(betAmount * winMultiplier);
        setMessage(`${result}${winMultiplier > 0 ? ` • Выигрыш: $${winAmount}` : ''}`);
        setGameHistory(prev => [{ result, bet: betAmount, win: winAmount }, ...prev.slice(0, 4)]);
        setGameState('result');
        setInsuranceOffered(false);
        setDealerHasAceUp(false);
      }, 900);
    };

    dealerTurn(dealerCards);
  };

  const double = () => {
    if (!canDouble || userBalance < betAmount * 2) return;
    
    setBetAmount(prev => prev * 2);
    hit();
    stand();
  };

  const resetGame = () => {
    setGameState('betting');
    setPlayerCards([]);
    setDealerCards([]);
    setMessage('');
    setPlayerScore(0);
    setDealerScore(0);
    setInsuranceOffered(false);
    setInsuranceTaken(false);
    setDealerHasAceUp(false);
    setHighlight(null);
  };

  const quickBet = (amount: number) => {
    setBetAmount(amount);
  };

  const renderCard = (card: Card, hidden = false, index = 0) => {
    if (hidden) {
      return (
        <div className="relative w-24 h-36 bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg shadow-lg border border-gray-700 flex items-center justify-center">
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black rounded-lg opacity-70"></div>
          <div className="text-4xl">🃏</div>
        </div>
      );
    }
    
    return (
      <div
        key={index}
        className={cn(
          "relative w-24 h-36 rounded-xl shadow-lg border flex flex-col items-center justify-center p-3 select-none snap-start",
          "transition-transform duration-200 hover:-translate-y-1",
          getCardColor(card.suit),
          card.suit === 'hearts' || card.suit === 'diamonds'
            ? "bg-gradient-to-br from-gray-900 to-gray-800 border-red-500/20"
            : "bg-gradient-to-br from-gray-900 to-black border-gray-700"
        )}
      >
        <div className="absolute top-2 left-2 text-2xl font-bold">
          {card.rank}
        </div>
        <div className="absolute top-2 right-2 text-2xl">
          {getCardSymbol(card.suit)}
        </div>
        <div className="text-5xl">
          {getCardSymbol(card.suit)}
        </div>
        <div className="absolute bottom-2 right-2 text-2xl font-bold rotate-180">
          {card.rank}
        </div>
        <div className="absolute bottom-2 left-2 text-2xl rotate-180">
          {getCardSymbol(card.suit)}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Game Area */}
        <div className="lg:col-span-2">
          <div className="bg-gradient-to-br from-gray-800 to-black rounded-2xl p-6 border border-white/10 shadow-[0_0_0_1px_rgba(255,255,255,0.05)]">
            {/* Dealer Area */}
            <div className={cn(
              "mb-12 rounded-2xl p-4 transition-colors",
              highlight === 'dealer' ? 'bg-white/5 border border-white/10' : 'bg-transparent'
            )}>
              <div className="flex justify-between items-center mb-4">
                <div>
                  <div className="text-gray-400">Дилер</div>
                  <div className="text-2xl font-bold">
                    {dealerHidden ? '?' : dealerScore} {dealerScore > 21 && '💥'}
                  </div>
                </div>
                <div className="text-gray-400">
                  {gameState === 'playing' ? 'Карта скрыта' : 'Дилер играет'}
                </div>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
                {dealerCards.map((card, index) =>
                  renderCard(card, dealerHidden && index === 1, index)
                )}
                {dealerCards.length === 0 && (
                  <div className="w-24 h-36 bg-gray-900 rounded-lg border-2 border-dashed border-gray-700 flex items-center justify-center text-gray-500">
                    Карты
                  </div>
                )}
              </div>
            </div>

            {/* Player Area */}
            <div className={cn(
              "rounded-2xl p-4 transition-colors",
              highlight === 'player' ? 'bg-white/5 border border-white/10' : 'bg-transparent'
            )}>
              <div className="flex justify-between items-center mb-4">
                <div>
                  <div className="text-gray-400">Игрок</div>
                  <div className="text-2xl font-bold">
                    {playerScore} {playerScore > 21 && '💥'}
                  </div>
                </div>
                <div className="text-gray-400">
                  Баланс: ${userBalance.toLocaleString()}
                </div>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
                {playerCards.map((card, index) => renderCard(card, false, index))}
                {playerCards.length === 0 && (
                  <div className="w-24 h-36 bg-gray-900 rounded-lg border-2 border-dashed border-gray-700 flex items-center justify-center text-gray-500">
                    Карты
                  </div>
                )}
              </div>
            </div>

            {/* Message Display */}
            {message && (
              <div className={cn(
                "mt-6 p-4 rounded-lg text-center font-bold",
                message.includes('выиграл') || message.includes('Выигрыш')
                  ? "bg-green-900/30 text-green-400"
                  : message.includes('проиграл') || message.includes('Перебор')
                  ? "bg-red-900/30 text-red-400"
                  : "bg-gray-900/50 text-white"
              )}>
                {message}
              </div>
            )}

            {/* Game Controls */}
            <div className="mt-8">
              {gameState === 'betting' ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-gray-400 block mb-2">Сумма ставки</label>
                    <div className="flex gap-2 flex-wrap">
                      {[10, 25, 50, 100, 500].map((amount) => (
                        <button
                          key={amount}
                          onClick={() => quickBet(amount)}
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
                  <div className="flex gap-4">
                    <input
                      type="range"
                      min="10"
                      max={Math.min(userBalance, 1000)}
                      step="10"
                      value={betAmount}
                      onChange={(e) => setBetAmount(parseInt(e.target.value))}
                      className="flex-1"
                    />
                    <div className="w-32 px-4 py-2 bg-gray-900 rounded-lg text-center font-bold">
                      ${betAmount}
                    </div>
                  </div>
                  <button
                    onClick={placeBet}
                    disabled={userBalance < betAmount}
                    className={cn(
                      "w-full py-3 rounded-lg font-bold text-lg transition-colors",
                      userBalance >= betAmount
                        ? "bg-white text-black hover:bg-gray-200"
                        : "bg-gray-600 cursor-not-allowed"
                    )}
                  >
                    Сделать ставку
                  </button>
                </div>
              ) : (
                <div className="flex gap-3 flex-wrap">
                  {insuranceOffered && gameState === 'playing' && dealerHasAceUp && (
                    <button
                      onClick={() => {
                        // демо-страховка: просто визуально фиксируем выбор
                        setInsuranceTaken(true);
                        setInsuranceOffered(false);
                        setMessage('Страховка принята. Продолжайте ход.');
                      }}
                      disabled={insuranceTaken}
                      className={cn(
                        "px-6 py-3 rounded-lg font-bold flex-1",
                        insuranceTaken ? 'bg-gray-700 cursor-not-allowed' : 'bg-purple-700 hover:bg-purple-800'
                      )}
                    >
                      Страховка
                    </button>
                  )}

                  <button
                    onClick={hit}
                    disabled={gameState !== 'playing'}
                    className={cn(
                      "px-6 py-3 rounded-lg font-bold flex-1",
                      gameState === 'playing'
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-gray-700 cursor-not-allowed"
                    )}
                  >
                    Взять карту
                  </button>
                  <button
                    onClick={stand}
                    disabled={gameState !== 'playing'}
                    className={cn(
                      "px-6 py-3 rounded-lg font-bold flex-1",
                      gameState === 'playing'
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-gray-700 cursor-not-allowed"
                    )}
                  >
                    Остаться
                  </button>
                  <button
                    onClick={double}
                    disabled={!canDouble || gameState !== 'playing'}
                    className={cn(
                      "px-6 py-3 rounded-lg font-bold flex-1",
                      canDouble && gameState === 'playing'
                        ? "bg-blue-600 hover:bg-blue-700"
                        : "bg-gray-700 cursor-not-allowed"
                    )}
                  >
                    Удвоить
                  </button>
                  <button
                    onClick={resetGame}
                    className="px-6 py-3 bg-gray-700 rounded-lg font-bold hover:bg-gray-600 flex-1"
                  >
                    Новая игра
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Side Panel */}
        <div className="space-y-6">
          {/* Game Rules */}
          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">Правила игры</h3>
            <ul className="space-y-3 text-gray-400">
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-white rounded-full mt-2"></div>
                <span>Цель: набрать 21 или больше дилера</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-white rounded-full mt-2"></div>
                <span>Туз = 11 или 1</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-white rounded-full mt-2"></div>
                <span>Картинки = 10</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-white rounded-full mt-2"></div>
                <span>Дилер останавливается на 17</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-white rounded-full mt-2"></div>
                <span>Выигрыш: x2 ставки</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-white rounded-full mt-2"></div>
                <span>Блэкджек (21 с двумя картами): x2.5</span>
              </li>
            </ul>
          </div>

          {/* History */}
          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">История игр</h3>
            <div className="space-y-2">
              {gameHistory.length > 0 ? (
                gameHistory.map((game, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center p-3 bg-gray-900 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center",
                        game.win > 0
                          ? game.result.includes('Блэкджек')
                            ? "bg-purple-900/30"
                            : "bg-green-900/30"
                          : game.win === 0
                          ? "bg-red-900/30"
                          : "bg-yellow-900/30"
                      )}>
                        {game.win > 0 ? (game.result.includes('Блэкджек') ? '♠️' : '🎉') : 
                         game.win === 0 ? '😔' : '🤝'}
                      </div>
                      <div>
                        <div className="font-medium text-sm">
                          {game.result.length > 15 ? game.result.substring(0, 15) + '...' : game.result}
                        </div>
                        <div className="text-xs text-gray-400">
                          Ставка: ${game.bet}
                        </div>
                      </div>
                    </div>
                    <div className={cn(
                      "font-bold",
                      game.win > 0 ? "text-green-400" : 
                      game.win === 0 ? "text-red-400" : "text-yellow-400"
                    )}>
                      {game.win > 0 ? `+$${game.win}` : 
                       game.win === 0 ? `-$${game.bet}` : 'Возврат'}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-gray-400 text-center py-4">
                  Нет истории игры
                </div>
              )}
            </div>
          </div>

          {/* Statistics */}
          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">Статистика</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Всего игр:</span>
                <span className="font-bold">{gameHistory.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Побед:</span>
                <span className="font-bold text-green-400">
                  {gameHistory.filter(g => g.win > 0).length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Проигрышей:</span>
                <span className="font-bold text-red-400">
                  {gameHistory.filter(g => g.win === 0).length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Ничьих:</span>
                <span className="font-bold text-yellow-400">
                  {gameHistory.filter(g => g.win === g.bet).length}
                </span>
              </div>
              <div className="pt-3 border-t border-gray-700">
                <div className="flex justify-between">
                  <span className="text-gray-400">Соотношение побед:</span>
                  <span className="font-bold">
                    {gameHistory.length > 0
                      ? `${((gameHistory.filter(g => g.win > 0).length / gameHistory.length) * 100).toFixed(1)}%`
                      : '0%'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}