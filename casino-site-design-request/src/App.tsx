import { useEffect, useMemo, useState } from 'react';
import { cn } from './utils/cn';
import {
  Account,
  ADMIN_CREDENTIALS,
  createAccount,
  loadAccounts,
  loadSession,
  saveAccounts,
  saveSession,
  touchLastLogin,
} from './utils/auth';
import { formatRuDateTime } from './utils/storage';

import { BofordLogo } from './components/BofordLogo';
import { Balance } from './components/Balance';

type Currency = 'USD' | 'RUB';
const CURRENCY_KEY = 'boford_currency_v1';
const USD_TO_RUB = 92; // фиксированный курс для UI

function formatMoney(amountUsd: number, currency: Currency) {
  const value = currency === 'RUB' ? Math.round(amountUsd * USD_TO_RUB) : amountUsd;
  const formatter = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: currency === 'RUB' ? 'RUB' : 'USD',
    maximumFractionDigits: 0,
  });
  return formatter.format(value);
}


import { UserProfile } from './components/UserProfile';
import { CasinoGames } from './components/CasinoGames';
import { SlotMachine } from './components/SlotMachine';
import { BlackjackGame } from './components/BlackjackGame';
import { DailyBonus } from './components/DailyBonus';
import { GameHistory } from './components/GameHistory';
import { AdminPanel } from './components/AdminPanel';
import { AuthGate, type AuthSubmit } from './components/AuthGate';

type GameResult = {
  id: number;
  game: string;
  bet: number;
  win: number;
  timestamp: string;
};

type WinChances = {
  slots: number; // 0..100
  blackjack: number; // 0..100
  roulette: number; // 0..100
};

const WIN_CHANCES_KEY = 'boford_win_chances_v1';
const GAME_HISTORY_KEY = 'boford_game_history_v1';

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function loadWinChances(): WinChances {
  const raw = localStorage.getItem(WIN_CHANCES_KEY);
  if (!raw) return { slots: 35, blackjack: 48, roulette: 32 };
  try {
    const parsed = JSON.parse(raw) as Partial<WinChances>;
    return {
      slots: clamp(parsed.slots ?? 35, 1, 100),
      blackjack: clamp(parsed.blackjack ?? 48, 1, 100),
      roulette: clamp(parsed.roulette ?? 32, 1, 100),
    };
  } catch {
    return { slots: 35, blackjack: 48, roulette: 32 };
  }
}

function App() {
  const [accounts, setAccounts] = useState<Account[]>(() => loadAccounts());
  const [session, setSession] = useState(() => loadSession());
  const [currency, setCurrency] = useState<Currency>(() => {
    const raw = localStorage.getItem(CURRENCY_KEY);
    return raw === 'RUB' ? 'RUB' : 'USD';
  });
  const [winChances, setWinChances] = useState<WinChances>(() => loadWinChances());
  const [activeTab, setActiveTab] = useState<'games' | 'slots' | 'blackjack' | 'bonus' | 'history' | 'profile' | 'deposit' | 'admin'>('games');

  const [gameHistory, setGameHistory] = useState<GameResult[]>(() => {
    const raw = localStorage.getItem(GAME_HISTORY_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as GameResult[];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    saveAccounts(accounts);
  }, [accounts]);

  useEffect(() => {
    saveSession(session);
  }, [session]);

  useEffect(() => {
    localStorage.setItem(CURRENCY_KEY, currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem(WIN_CHANCES_KEY, JSON.stringify(winChances));
  }, [winChances]);

  useEffect(() => {
    localStorage.setItem(GAME_HISTORY_KEY, JSON.stringify(gameHistory));
  }, [gameHistory]);

  const currentAccount = useMemo(() => {
    if (!session || session.isAdmin) return null;
    return accounts.find(a => a.id === session.accountId) ?? null;
  }, [accounts, session]);

  const isAdmin = !!session?.isAdmin;

  const effectiveBalance = currentAccount?.balance ?? 0;
  const effectiveTickets = currentAccount?.tickets ?? 0;

  const handleLogout = () => {
    setSession(null);
    setActiveTab('games');
  };

  const updateAccount = (accountId: string, patch: Partial<Account>) => {
    setAccounts(prev => prev.map(a => (a.id === accountId ? { ...a, ...patch } : a)));
  };

  const computeGenericGameWin = (bet: number, chancePct: number): number => {
    const r = Math.random() * 100;
    if (r > chancePct) return 0;
    return Math.floor(bet * (1 + Math.random() * 3));
  };

  const handleBet = (amount: number, gameName: string) => {
    if (!currentAccount) return false;
    if (currentAccount.balance < amount) return false;

    const chancePct =
      gameName === 'Slot Machine'
        ? winChances.slots
        : gameName === 'Blackjack'
          ? winChances.blackjack
          : winChances.roulette;

    const winAmount = computeGenericGameWin(amount, chancePct);
    const newBalance = currentAccount.balance - amount + winAmount;

    updateAccount(currentAccount.id, { balance: newBalance });

    const newResult: GameResult = {
      id: Date.now(),
      game: gameName,
      bet: amount,
      win: winAmount,
      timestamp: formatRuDateTime(Date.now()),
    };

    setGameHistory(prev => [newResult, ...prev]);

    return { winAmount, newBalance };
  };

  const handleDeposit = (amount: number) => {
    if (!currentAccount) return;
    updateAccount(currentAccount.id, { balance: currentAccount.balance + amount });
  };

  const handleWithdraw = (amount: number) => {
    if (!currentAccount) return false;
    if (currentAccount.balance < amount) return false;
    updateAccount(currentAccount.id, { balance: currentAccount.balance - amount });
    return true;
  };

  const handleAddTickets = (amount: number) => {
    if (!currentAccount) return;
    updateAccount(currentAccount.id, { tickets: currentAccount.tickets + amount });
  };

  // Admin: user operations
  const adminUsers = accounts.map(a => ({
    id: a.id,
    username: a.username,
    email: a.email,
    balance: a.balance,
    tickets: a.tickets,
    lastLoginDate: a.lastLoginAtMs ? new Date(a.lastLoginAtMs).toLocaleDateString('ru-RU') : '',
  }));

  const handleUpdateUserBalance = (userId: string, newBalance: number) => {
    updateAccount(userId, { balance: Math.max(0, newBalance) });
  };

  const handleUpdateUserTickets = (userId: string, newTickets: number) => {
    updateAccount(userId, { tickets: Math.max(0, newTickets) });
  };

  const handleAddUser = (username: string, email: string, password: string, balance: number) => {
    // Admin add user (balance allowed)
    const newAcc = createAccount({ username, email, password });
    newAcc.balance = Math.max(0, balance);
    setAccounts(prev => [...prev, newAcc]);
  };

  const handleDeleteUser = (userId: string) => {
    setAccounts(prev => prev.filter(a => a.id !== userId));
    if (session && !session.isAdmin && session.accountId === userId) {
      setSession(null);
    }
  };

  const handleUpdateWinChances = (game: string, chance: number) => {
    const v = clamp(chance, 1, 100);
    if (game === 'slots') setWinChances(prev => ({ ...prev, slots: v }));
    if (game === 'blackjack') setWinChances(prev => ({ ...prev, blackjack: v }));
    if (game === 'roulette') setWinChances(prev => ({ ...prev, roulette: v }));
  };

  const handleAuthSubmit = (payload: AuthSubmit) => {
    if (payload.mode === 'admin') {
      if (payload.username === ADMIN_CREDENTIALS.username && payload.password === ADMIN_CREDENTIALS.password) {
        setSession({ accountId: 'admin', isAdmin: true, startedAtMs: Date.now() });
        setActiveTab('admin');
      } else {
        alert('Неверные данные администратора');
      }
      return;
    }

    if (payload.mode === 'register') {
      const username = payload.username.trim();
      const email = payload.email.trim();
      const password = payload.password;

      if (!username || username.length < 3) {
        alert('Логин должен быть минимум 3 символа');
        return;
      }

      const emailOk = /.+@.+\..+/.test(email);
      if (!emailOk) {
        alert('Введите корректную почту');
        return;
      }

      if (accounts.some(a => a.email.toLowerCase() === email.toLowerCase())) {
        alert('Аккаунт с такой почтой уже существует');
        return;
      }

      if (accounts.some(a => a.username.toLowerCase() === username.toLowerCase())) {
        alert('Такой логин уже занят');
        return;
      }

      if (password.length < 4) {
        alert('Пароль должен быть минимум 4 символа');
        return;
      }

      let acc = createAccount({ username, email, password });
      // баланс нового аккаунта строго 0
      acc = { ...acc, balance: 0 };
      acc = touchLastLogin(acc);

      setAccounts(prev => [...prev, acc]);
      setSession({ accountId: acc.id, isAdmin: false, startedAtMs: Date.now() });
      setActiveTab('games');
      return;
    }

    if (payload.mode === 'login') {
      const email = payload.email.trim();
      const password = payload.password;

      const acc = accounts.find(a => a.email.toLowerCase() === email.toLowerCase());
      if (!acc) {
        alert('Аккаунт не найден');
        return;
      }
      if (acc.password !== password) {
        alert('Неверный пароль');
        return;
      }

      const updated = touchLastLogin(acc);
      setAccounts(prev => prev.map(a => (a.id === acc.id ? updated : a)));
      setSession({ accountId: acc.id, isAdmin: false, startedAtMs: Date.now() });
      setActiveTab('games');
    }
  };

  // Gate when not logged in
  if (!session) {
    return <AuthGate onSubmit={handleAuthSubmit} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white overflow-x-hidden">
      <header className="border-b border-gray-800">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <BofordLogo />

            <div className="flex items-center gap-3 flex-wrap justify-center md:justify-end">
              {!isAdmin && currentAccount && (
                <>
                  <div className="flex items-center gap-2 bg-gray-800 rounded-xl px-3 py-2 border border-gray-700">
                    <span className="text-xs text-gray-400">Валюта</span>
                    <div className="flex bg-gray-900 rounded-lg border border-gray-700 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setCurrency('USD')}
                        className={cn(
                          'px-3 py-2 text-sm font-bold',
                          currency === 'USD' ? 'bg-white text-black' : 'text-gray-300 hover:text-white'
                        )}
                      >
                        $
                      </button>
                      <button
                        type="button"
                        onClick={() => setCurrency('RUB')}
                        className={cn(
                          'px-3 py-2 text-sm font-bold',
                          currency === 'RUB' ? 'bg-white text-black' : 'text-gray-300 hover:text-white'
                        )}
                      >
                        ₽
                      </button>
                    </div>
                  </div>

                  <Balance balanceLabel={formatMoney(effectiveBalance, currency)} tickets={effectiveTickets} />
                  <UserProfile username={currentAccount.username} onLogout={handleLogout} onDeposit={handleDeposit} onWithdraw={handleWithdraw} />
                </>
              )}

              {isAdmin && (
                <div className="flex items-center gap-3">
                  <div className="px-4 py-2 bg-gray-800 rounded-xl border border-gray-700">
                    <div className="text-sm text-gray-400">Администратор</div>
                    <div className="font-bold">{ADMIN_CREDENTIALS.username}</div>
                  </div>
                  <button onClick={handleLogout} className="px-4 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200">
                    Выйти
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-2">
        <div className="flex border-b border-gray-800 overflow-x-auto">
          {!isAdmin && (
            <>
              <button
                onClick={() => setActiveTab('games')}
                className={cn('px-6 py-3 font-semibold transition-colors whitespace-nowrap', activeTab === 'games' ? 'text-white border-b-2 border-white' : 'text-gray-400 hover:text-white')}
              >
                Игры
              </button>
              <button
                onClick={() => setActiveTab('slots')}
                className={cn('px-6 py-3 font-semibold transition-colors whitespace-nowrap', activeTab === 'slots' ? 'text-white border-b-2 border-white' : 'text-gray-400 hover:text-white')}
              >
                Слоты
              </button>
              <button
                onClick={() => setActiveTab('blackjack')}
                className={cn(
                  'px-6 py-3 font-semibold transition-colors whitespace-nowrap',
                  activeTab === 'blackjack' ? 'text-white border-b-2 border-white' : 'text-gray-400 hover:text-white'
                )}
              >
                Блэкджек
              </button>
              <button
                onClick={() => setActiveTab('bonus')}
                className={cn('px-6 py-3 font-semibold transition-colors whitespace-nowrap', activeTab === 'bonus' ? 'text-white border-b-2 border-white' : 'text-gray-400 hover:text-white')}
              >
                Розыгрыш
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={cn('px-6 py-3 font-semibold transition-colors whitespace-nowrap', activeTab === 'history' ? 'text-white border-b-2 border-white' : 'text-gray-400 hover:text-white')}
              >
                История
              </button>
              <button
                onClick={() => setActiveTab('deposit')}
                className={cn('px-6 py-3 font-semibold transition-colors whitespace-nowrap', activeTab === 'deposit' ? 'text-white border-b-2 border-white' : 'text-gray-400 hover:text-white')}
              >
                Пополнение
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={cn('px-6 py-3 font-semibold transition-colors whitespace-nowrap', activeTab === 'profile' ? 'text-white border-b-2 border-white' : 'text-gray-400 hover:text-white')}
              >
                Профиль
              </button>
            </>
          )}

          {isAdmin && (
            <button
              onClick={() => setActiveTab('admin')}
              className={cn('px-6 py-3 font-semibold transition-colors whitespace-nowrap', activeTab === 'admin' ? 'text-white border-b-2 border-white' : 'text-gray-400 hover:text-white')}
            >
              Админ
            </button>
          )}
        </div>
      </div>

      <main className="container mx-auto px-4 py-8">
        {!isAdmin && currentAccount && activeTab === 'games' && <CasinoGames onBet={handleBet} userBalance={effectiveBalance} />}

        {!isAdmin && currentAccount && activeTab === 'slots' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-2">Игровые автоматы</h2>
              <p className="text-gray-400">Баланс общий для аккаунта. Новые аккаунты начинаются с 0.</p>
            </div>
            <SlotMachine balance={effectiveBalance} onSpin={(bet: number) => void handleBet(bet, 'Slot Machine')} />
          </div>
        )}

        {!isAdmin && currentAccount && activeTab === 'blackjack' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-2">Blackjack (21)</h2>
              <p className="text-gray-400">Классическая карточная игра против дилера</p>
            </div>
            <BlackjackGame onBet={handleBet} userBalance={effectiveBalance} />
          </div>
        )}

        {!isAdmin && currentAccount && activeTab === 'bonus' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-2">Розыгрыш $1200</h2>
              <p className="text-gray-400">Получайте 1 билет раз в 24 часа и участвуйте в розыгрыше.</p>
            </div>
            <DailyBonus onClaim={handleAddTickets} userTickets={effectiveTickets} />
          </div>
        )}

        {!isAdmin && currentAccount && activeTab === 'history' && <GameHistory history={gameHistory} />}

        {!isAdmin && currentAccount && activeTab === 'deposit' && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-3xl font-bold mb-2">Пополнение счета</h2>
              <p className="text-gray-400">Выберите способ пополнения и следуйте инструкции</p>
            </div>
            <UserProfile username={currentAccount.username} onLogout={handleLogout} onDeposit={handleDeposit} onWithdraw={handleWithdraw} defaultOpen="deposit" />
          </div>
        )}

        {!isAdmin && currentAccount && activeTab === 'profile' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-gray-800 rounded-xl p-6 mb-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <h2 className="text-2xl font-bold">Аккаунт</h2>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Выйти
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between gap-6">
                  <span className="text-gray-400">Логин</span>
                  <span className="font-bold">{currentAccount.username}</span>
                </div>
                <div className="flex justify-between gap-6">
                  <span className="text-gray-400">Почта</span>
                  <span className="font-bold">{currentAccount.email}</span>
                </div>
                <div className="flex justify-between gap-6">
                  <span className="text-gray-400">Баланс</span>
                  <span className="font-bold">{formatMoney(currentAccount.balance, currency)}</span>
                </div>
                <div className="flex justify-between gap-6">
                  <span className="text-gray-400">Билеты</span>
                  <span className="font-bold text-yellow-300">{currentAccount.tickets}</span>
                </div>
                <div className="flex justify-between gap-6">
                  <span className="text-gray-400">Последний вход</span>
                  <span className="font-bold">{currentAccount.lastLoginAtMs ? formatRuDateTime(currentAccount.lastLoginAtMs) : '—'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {isAdmin && activeTab === 'admin' && (
          <AdminPanel
            users={adminUsers}
            onUpdateUserBalance={handleUpdateUserBalance}
            onUpdateUserTickets={handleUpdateUserTickets}
            onAddUser={handleAddUser}
            onDeleteUser={handleDeleteUser}
            winChances={winChances}
            onUpdateWinChances={handleUpdateWinChances}
          />
        )}
      </main>

      <footer className="border-t border-gray-800 mt-8">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-400 text-sm">© {new Date().getFullYear()} BOFORD. Все права защищены.</div>
            <div className="flex gap-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white text-sm">Правила</a>
              <a href="#" className="text-gray-400 hover:text-white text-sm">Поддержка</a>
              <a href="#" className="text-gray-400 hover:text-white text-sm">Ответственная игра</a>
            </div>
          </div>
          <div className="text-center text-gray-500 text-xs mt-4">Играйте ответственно. Только 18+.</div>
        </div>
      </footer>
    </div>
  );
}

export default App;
