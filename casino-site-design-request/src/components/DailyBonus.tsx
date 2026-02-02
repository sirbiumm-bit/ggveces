import { useState, useEffect } from 'react';
import { cn } from '../utils/cn';

interface DailyBonusProps {
  onClaim: (tickets: number) => void;
  userTickets: number;
}

const BONUS_DAYS = [
  { day: 1, tickets: 1, icon: '🎫' },
  { day: 2, tickets: 2, icon: '🎫' },
  { day: 3, tickets: 3, icon: '🎫' },
  { day: 4, tickets: 5, icon: '🎫' },
  { day: 5, tickets: 8, icon: '🎫' },
  { day: 6, tickets: 13, icon: '🎫' },
  { day: 7, tickets: 21, icon: '🎫' },
];

export function DailyBonus({ onClaim, userTickets }: DailyBonusProps) {
  const [currentDay, setCurrentDay] = useState(1);
  const [claimedDays, setClaimedDays] = useState<number[]>([]);
  const [nextBonusTime, setNextBonusTime] = useState('');
  const [streak, setStreak] = useState(0);
  const [canClaimToday, setCanClaimToday] = useState(true);

  useEffect(() => {
    // Загружаем данные из localStorage
    const savedClaimed = localStorage.getItem('boford_claimed_days');
    const savedStreak = localStorage.getItem('boford_streak');
    const savedDay = localStorage.getItem('boford_current_day');
    const lastClaim = localStorage.getItem('boford_last_claim');
    
    if (savedClaimed) {
      setClaimedDays(JSON.parse(savedClaimed));
    }
    if (savedStreak) {
      setStreak(parseInt(savedStreak));
    }
    if (savedDay) {
      setCurrentDay(parseInt(savedDay));
    }

    // Проверяем, можно ли забрать бонус сегодня (через 24 часа)
    if (lastClaim) {
      const lastClaimTime = parseInt(lastClaim);
      const now = new Date().getTime();
      const twentyFourHours = 24 * 60 * 60 * 1000;
      
      if (now - lastClaimTime < twentyFourHours) {
        setCanClaimToday(false);
        const nextAvailable = new Date(lastClaimTime + twentyFourHours);
        setNextBonusTime(nextAvailable.toLocaleString('ru-RU', {
          day: 'numeric',
          month: 'long',
          hour: '2-digit',
          minute: '2-digit'
        }));
      } else {
        setCanClaimToday(true);
        setNextBonusTime('Сейчас доступно');
      }
    } else {
      setCanClaimToday(true);
      setNextBonusTime('Сейчас доступно');
    }
  }, []);

  const claimBonus = (day: number) => {
    if (!canClaimToday) {
      alert('Бонус можно забрать только раз в 24 часа!');
      return;
    }

    if (claimedDays.includes(day)) {
      alert('Бонус уже получен!');
      return;
    }

    const bonusTickets = BONUS_DAYS.find(d => d.day === day)?.tickets || 0;
    onClaim(bonusTickets);
    
    const newClaimedDays = [...claimedDays, day];
    setClaimedDays(newClaimedDays);
    setStreak(prev => prev + 1);
    
    if (day === 7) {
      setCurrentDay(1);
    } else {
      setCurrentDay(day + 1);
    }

    // Сохраняем в localStorage
    localStorage.setItem('boford_claimed_days', JSON.stringify(newClaimedDays));
    localStorage.setItem('boford_streak', (streak + 1).toString());
    localStorage.setItem('boford_current_day', (day === 7 ? 1 : day + 1).toString());
    localStorage.setItem('boford_last_claim', Date.now().toString());

    // Обновляем время следующего бонуса
    setCanClaimToday(false);
    const nextAvailable = new Date(Date.now() + 24 * 60 * 60 * 1000);
    setNextBonusTime(nextAvailable.toLocaleString('ru-RU', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit'
    }));
  };

  const canClaim = (day: number) => {
    return day === currentDay && !claimedDays.includes(day) && canClaimToday;
  };

  const getBonusStatus = (day: number) => {
    if (claimedDays.includes(day)) {
      return 'claimed';
    }
    if (day === currentDay && canClaimToday) {
      return 'available';
    }
    if (day < currentDay) {
      return 'missed';
    }
    return 'upcoming';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Bonus Calendar */}
        <div className="lg:col-span-2">
                      <div className="bg-gray-800 rounded-2xl p-6">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6 mb-8">
              <div>
                <div className="text-gray-400">Текущая серия</div>
                <div className="text-3xl font-bold">{streak} дней</div>
              </div>
              <div>
                <div className="text-gray-400">Следующий бонус</div>
                <div className="text-xl font-bold text-green-400">{nextBonusTime}</div>
              </div>
              <div>
                <div className="text-gray-400 break-words">Ваши билеты</div>
                <div className="text-3xl font-bold text-yellow-300 break-words">{userTickets}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
              {BONUS_DAYS.map((bonus) => {
                const status = getBonusStatus(bonus.day);
                return (
                  <div
                    key={bonus.day}
                    className={cn(
                      "rounded-xl p-4 text-center transition-all",
                      status === 'claimed' && "bg-gray-900 border-2 border-green-500",
                      status === 'available' && "bg-gradient-to-br from-green-900/30 to-emerald-900/30 border-2 border-green-400 animate-pulse",
                      status === 'missed' && "bg-gray-900/50 border-2 border-gray-700 opacity-50",
                      status === 'upcoming' && "bg-gray-900 border-2 border-gray-700"
                    )}
                  >
                    <div className="text-4xl mb-2">{bonus.icon}</div>
                    <div className="text-lg font-bold mb-1">День {bonus.day}</div>
                    <div className="text-2xl font-bold text-yellow-300 mb-3">{bonus.tickets} билетов</div>
                    
                    {status === 'claimed' && (
                      <div className="px-3 py-1 bg-green-900/30 text-green-400 rounded-full text-sm">
                        Получено
                      </div>
                    )}
                    {status === 'available' && (
                      <button
                        onClick={() => claimBonus(bonus.day)}
                        className="w-full px-4 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Забрать
                      </button>
                    )}
                    {status === 'missed' && (
                      <div className="px-3 py-1 bg-red-900/30 text-red-400 rounded-full text-sm">
                        Пропущено
                      </div>
                    )}
                    {status === 'upcoming' && (
                      <div className="px-3 py-1 bg-gray-800 text-gray-400 rounded-full text-sm">
                        Скоро
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-8 p-4 bg-gray-900 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold">Следующий бонус: День {currentDay}</div>
                  <div className="text-gray-400 text-sm">Только 1 билет в 24 часа</div>
                </div>
                <button
                  onClick={() => claimBonus(currentDay)}
                  disabled={!canClaim(currentDay)}
                  className={cn(
                    "px-6 py-2 rounded-lg font-bold transition-colors",
                    canClaim(currentDay)
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-gray-700 cursor-not-allowed"
                  )}
                >
                  Забрать бонус
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bonus Info & Rewards */}
        <div className="space-y-6">
          {/* Raffle Info */}
          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">Розыгрыш $1200</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="text-4xl">🏆</div>
                <div>
                  <div className="font-bold">Главный приз: $1200</div>
                  <div className="text-gray-400 text-sm">Каждую неделю</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-4xl">🎫</div>
                <div>
                  <div className="font-bold">1 билет = 1 шанс</div>
                  <div className="text-gray-400 text-sm">Чем больше билетов, тем выше шанс</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-4xl">📅</div>
                <div>
                  <div className="font-bold">Розыгрыш: каждое воскресенье</div>
                  <div className="text-gray-400 text-sm">В 20:00 по московскому времени</div>
                </div>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">Статистика бонусов</h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-400">Всего получено билетов:</span>
                <span className="font-bold">
                  {claimedDays.reduce((sum, day) => sum + (BONUS_DAYS.find(d => d.day === day)?.tickets || 0), 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Макс. серия:</span>
                <span className="font-bold">{streak} дней</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Пропущено дней:</span>
                <span className="font-bold text-red-400">
                  {currentDay - 1 - claimedDays.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Следующий бонус:</span>
                <span className="font-bold text-green-400">
                  День {currentDay}: {BONUS_DAYS.find(d => d.day === currentDay)?.tickets || 0} билетов
                </span>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">Как увеличить шансы?</h3>
            <ul className="space-y-3 text-gray-400">
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-white rounded-full mt-2"></div>
                <span>Заходите каждый день для получения билетов</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-white rounded-full mt-2"></div>
                <span>Играйте в игры для получения дополнительных билетов</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-2 h-2 bg-white rounded-full mt-2"></div>
                <span>Не пропускайте дни - это увеличивает количество билетов</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}