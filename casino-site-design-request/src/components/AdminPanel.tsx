import { useState } from 'react';
import { cn } from '../utils/cn';

interface AdminPanelProps {
  users: Array<{
    id: string;
    username: string;
    email: string;
    balance: number;
    tickets: number;
    lastLoginDate: string;
  }>;
  onUpdateUserBalance: (userId: string, newBalance: number) => void;
  onUpdateUserTickets: (userId: string, newTickets: number) => void;
  onAddUser: (username: string, email: string, password: string, balance: number) => void;
  onDeleteUser: (userId: string) => void;
  winChances: {
    slots: number;
    blackjack: number;
    roulette: number;
  };
  onUpdateWinChances: (game: string, chance: number) => void;
}

export function AdminPanel({
  users,
  onUpdateUserBalance,
  onUpdateUserTickets,
  onAddUser,
  onDeleteUser,
  winChances,
  onUpdateWinChances,
}: AdminPanelProps) {
  const [activeSection, setActiveSection] = useState<'users' | 'chances' | 'stats'>('users');
  const [newUser, setNewUser] = useState({ username: '', email: '', password: '', balance: 1000 });
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalBalance = users.reduce((sum, user) => sum + user.balance, 0);
  const totalTickets = users.reduce((sum, user) => sum + user.tickets, 0);
  const activeUsers = users.filter(user => user.lastLoginDate).length;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">Админ панель BOFORD</h2>
        <p className="text-gray-400">Управление казино и пользователями</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 rounded-xl p-6">
          <div className="text-gray-400">Всего пользователей</div>
          <div className="text-3xl font-bold">{users.length}</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-6">
          <div className="text-gray-400">Общий баланс</div>
          <div className="text-3xl font-bold">${totalBalance.toLocaleString()}</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-6">
          <div className="text-gray-400">Всего билетов</div>
          <div className="text-3xl font-bold">{totalTickets}</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-6">
          <div className="text-gray-400">Активных</div>
          <div className="text-3xl font-bold">{activeUsers}</div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex border-b border-gray-800 overflow-x-auto max-w-full">
        <button
          onClick={() => setActiveSection('users')}
          className={cn(
            "px-6 py-3 font-semibold transition-colors",
            activeSection === 'users'
              ? "text-white border-b-2 border-white"
              : "text-gray-400 hover:text-white"
          )}
        >
          Пользователи
        </button>
        <button
          onClick={() => setActiveSection('chances')}
          className={cn(
            "px-6 py-3 font-semibold transition-colors",
            activeSection === 'chances'
              ? "text-white border-b-2 border-white"
              : "text-gray-400 hover:text-white"
          )}
        >
          Шансы выигрыша
        </button>
        <button
          onClick={() => setActiveSection('stats')}
          className={cn(
            "px-6 py-3 font-semibold transition-colors",
            activeSection === 'stats'
              ? "text-white border-b-2 border-white"
              : "text-gray-400 hover:text-white"
          )}
        >
          Статистика
        </button>
      </div>

      {/* Users Management */}
      {activeSection === 'users' && (
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">Добавить нового пользователя</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <input
                type="text"
                placeholder="Имя пользователя"
                value={newUser.username}
                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                className="px-4 py-2 bg-gray-900 rounded-lg text-white placeholder-gray-400"
              />
              <input
                type="email"
                placeholder="Email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="px-4 py-2 bg-gray-900 rounded-lg text-white placeholder-gray-400"
              />
              <input
                type="password"
                placeholder="Пароль"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="px-4 py-2 bg-gray-900 rounded-lg text-white placeholder-gray-400"
              />
              <input
                type="number"
                placeholder="Баланс"
                value={newUser.balance}
                onChange={(e) => setNewUser({ ...newUser, balance: parseInt(e.target.value) || 0 })}
                className="px-4 py-2 bg-gray-900 rounded-lg text-white placeholder-gray-400"
              />
            </div>
            <button
              onClick={() => {
                onAddUser(newUser.username, newUser.email, newUser.password, newUser.balance);
                setNewUser({ username: '', email: '', password: '', balance: 1000 });
              }}
              className="mt-4 px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors"
            >
              Добавить пользователя
            </button>
          </div>

          <div className="bg-gray-800 rounded-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Управление пользователями</h3>
              <input
                type="text"
                placeholder="Поиск пользователей..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-4 py-2 bg-gray-900 rounded-lg text-white placeholder-gray-400 w-64"
              />
            </div>

            <div className="overflow-x-auto max-w-full">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold">Пользователь</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold">Email</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold">Баланс</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold">Билеты</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold">Последний вход</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold">Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
                            {user.username.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium">{user.username}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-400">{user.email}</td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold">${user.balance}</span>
                          <button
                            onClick={() => {
                              const newBalance = prompt(`Новый баланс для ${user.username}:`, user.balance.toString());
                              if (newBalance !== null) {
                                onUpdateUserBalance(user.id, parseInt(newBalance) || 0);
                              }
                            }}
                            className="text-xs px-2 py-1 bg-gray-700 rounded hover:bg-gray-600"
                          >
                            Изменить
                          </button>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-yellow-300">{user.tickets}</span>
                          <button
                            onClick={() => {
                              const newTickets = prompt(`Новое количество билетов для ${user.username}:`, user.tickets.toString());
                              if (newTickets !== null) {
                                onUpdateUserTickets(user.id, parseInt(newTickets) || 0);
                              }
                            }}
                            className="text-xs px-2 py-1 bg-gray-700 rounded hover:bg-gray-600"
                          >
                            Изменить
                          </button>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-400">{user.lastLoginDate || 'Никогда'}</td>
                      <td className="py-4 px-4">
                        <button
                          onClick={() => {
                            if (confirm(`Удалить пользователя ${user.username}?`)) {
                              onDeleteUser(user.id);
                            }
                          }}
                          className="px-3 py-1 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
                        >
                          Удалить
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Win Chances Management */}
      {activeSection === 'chances' && (
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-6">Управление шансами выигрыша</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">Слот-машины</span>
                    <span className="font-bold text-green-400">{winChances.slots}%</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={winChances.slots}
                    onChange={(e) => onUpdateWinChances('slots', parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>


              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">Блэкджек</span>
                    <span className="font-bold text-green-400">{winChances.blackjack}%</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={winChances.blackjack}
                    onChange={(e) => onUpdateWinChances('blackjack', parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">Рулетка</span>
                    <span className="font-bold text-green-400">{winChances.roulette}%</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={winChances.roulette}
                    onChange={(e) => onUpdateWinChances('roulette', parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-gray-900 rounded-lg">
              <h4 className="font-bold mb-2">Рекомендации</h4>
              <p className="text-gray-400 text-sm">
                Установите шансы выигрыша для каждой игры. Более высокие проценты увеличивают шансы игроков на победу,
                но уменьшают доход казино. Рекомендуемые значения: 30-40% для слотов, 25-35% для колеса, 45-55% для блэкджека.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Statistics */}
      {activeSection === 'stats' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">Распределение баланса</h3>
            <div className="space-y-3">
              {users.slice(0, 5).map((user) => (
                <div key={user.id} className="flex items-center justify-between">
                  <span className="text-gray-400">{user.username}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${(user.balance / totalBalance) * 100}%` }}
                      ></div>
                    </div>
                    <span className="font-bold">${user.balance.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">Активность пользователей</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-400">Новых пользователей за месяц</span>
                  <span className="font-bold">{users.length}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: '75%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-400">Средний баланс</span>
                  <span className="font-bold">${(totalBalance / users.length || 0).toFixed(2)}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '60%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-400">Общая сумма ставок</span>
                  <span className="font-bold">$1,234,567</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className="bg-red-500 h-2 rounded-full" style={{ width: '90%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-gray-800 rounded-xl p-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold mb-2">Экспорт данных</h3>
            <p className="text-gray-400">Экспорт данных пользователей в CSV</p>
          </div>
          <button className="px-6 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200">
            Экспорт CSV
          </button>
        </div>
      </div>
    </div>
  );
}