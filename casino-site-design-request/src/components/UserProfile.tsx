import { useState } from 'react';
import { cn } from '../utils/cn';

interface UserProfileProps {
  username: string;
  onLogout: () => void;
  onDeposit: (_amount: number) => void;
  onWithdraw: (amount: number) => boolean;
  defaultOpen?: 'deposit' | 'withdraw';
}

export function UserProfile({ username, onLogout, onWithdraw, defaultOpen }: UserProfileProps) {
  const [showDepositModal, setShowDepositModal] = useState(defaultOpen === 'deposit');
  const [showWithdrawModal, setShowWithdrawModal] = useState(defaultOpen === 'withdraw');

  const [depositMethod, setDepositMethod] = useState<'crypto' | 'telegram'>('crypto');
  const [depositUsdt, setDepositUsdt] = useState<number>(5);
  const [depositStatus, setDepositStatus] = useState<string>('');

  const [amount, setAmount] = useState(100);

  const CRYPTO_ADDRESS = 'UQAYSFZSBjg8xKyrfCBh_p_O9h1gWugif5Ul3Y7qICv4HZT2';

  const handleDeposit = () => {
    // В проекте пополнение через крипту/бот подтверждается вручную.
    // Баланс здесь НЕ начисляется автоматически.
    setDepositStatus('Проверяем ваш платеж! В среднем проверка идет от 5 до 3 рабочих дней.');
  };

  const handleWithdraw = () => {
    const success = onWithdraw(amount);
    if (success) {
      setShowWithdrawModal(false);
      setAmount(100);
    } else {
      alert('Недостаточно средств');
    }
  };

  return (
    <>
      <div className="flex items-center gap-4">
        <div className="text-right hidden md:block">
          <p className="font-medium">{username}</p>
          <p className="text-gray-400 text-sm">VIP Игрок</p>
        </div>
        <div className="relative group">
          <div className="w-10 h-10 bg-gradient-to-br from-gray-700 to-gray-900 rounded-full flex items-center justify-center cursor-pointer">
            <span className="font-bold">{username.charAt(0).toUpperCase()}</span>
          </div>
          <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-lg border border-gray-700 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all z-10">
            <div className="p-3 border-b border-gray-700">
              <p className="font-medium">{username}</p>
              <p className="text-gray-400 text-sm">Казино BOFORD</p>
            </div>
            <div className="p-2">
              <button
                onClick={() => setShowDepositModal(true)}
                className="w-full text-left px-3 py-2 hover:bg-gray-700 rounded-lg transition-colors"
              >
                Пополнить счет
              </button>
              <button
                onClick={() => setShowWithdrawModal(true)}
                className="w-full text-left px-3 py-2 hover:bg-gray-700 rounded-lg transition-colors"
              >
                Вывести средства
              </button>
              <button
                onClick={onLogout}
                className="w-full text-left px-3 py-2 hover:bg-red-900/30 text-red-400 rounded-lg transition-colors mt-2"
              >
                Выйти
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Deposit Modal */}
      {showDepositModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-gray-800 rounded-xl p-6 w-[calc(100%-2rem)] max-w-xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <h3 className="text-xl font-bold">Пополнение счета</h3>
              <button
                onClick={() => {
                  setShowDepositModal(false);
                  setDepositStatus('');
                }}
                className="px-3 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Закрыть
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <div className="text-gray-400 text-sm mb-2">Способ пополнения</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDepositMethod('crypto')}
                    className={cn(
                      'px-4 py-3 rounded-xl border font-bold text-left',
                      depositMethod === 'crypto'
                        ? 'bg-white text-black border-white'
                        : 'bg-gray-900 text-white border-gray-700 hover:border-gray-500'
                    )}
                  >
                    Криптовалюта
                    <div className={cn('text-xs mt-1', depositMethod === 'crypto' ? 'text-black/70' : 'text-gray-400')}>
                      Минимум 5 USDT • Суммы ниже не зачисляются
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDepositMethod('telegram')}
                    className={cn(
                      'px-4 py-3 rounded-xl border font-bold text-left',
                      depositMethod === 'telegram'
                        ? 'bg-white text-black border-white'
                        : 'bg-gray-900 text-white border-gray-700 hover:border-gray-500'
                    )}
                  >
                    Telegram
                    <div className={cn('text-xs mt-1', depositMethod === 'telegram' ? 'text-black/70' : 'text-gray-400')}>
                      Через бота @UpBetkaBot (подходит для РФ оплат)
                    </div>
                  </button>
                </div>
              </div>

              {depositMethod === 'crypto' && (
                <div className="space-y-4">
                  <div className="bg-gray-900 border border-gray-700 rounded-xl p-4">
                    <div className="text-sm text-gray-300 font-semibold">Криптовалюта (USDT)</div>
                    <div className="text-xs text-gray-400 mt-1">Минимум 5 USDT. Суммы ниже не зачисляются.</div>

                    <div className="mt-4">
                      <label className="text-gray-400 block mb-2 text-sm">Сумма (USDT)</label>
                      <input
                        type="number"
                        value={depositUsdt}
                        onChange={(e) => setDepositUsdt(Number(e.target.value) || 0)}
                        className="w-full px-4 py-2 bg-black/40 rounded-lg text-white border border-gray-700 focus:outline-none focus:border-white"
                        min={0}
                        step={1}
                      />
                      <div className="text-xs text-gray-500 mt-1">Рекомендуем отправлять сумму кратную 1 USDT.</div>
                    </div>

                    <div className="mt-4">
                      <div className="text-gray-400 text-sm mb-2">Адрес пополнения</div>
                      <div className="flex gap-2">
                        <input
                          readOnly
                          value={CRYPTO_ADDRESS}
                          className="flex-1 px-4 py-2 bg-black/40 rounded-lg text-white border border-gray-700"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(CRYPTO_ADDRESS);
                              setDepositStatus('Адрес скопирован. После оплаты нажмите «Пополнил».');
                            } catch {
                              setDepositStatus('Не удалось скопировать. Скопируйте адрес вручную.');
                            }
                          }}
                          className="px-4 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200"
                        >
                          Копировать
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          if (depositUsdt < 5) {
                            setDepositStatus('Минимум 5 USDT. Суммы ниже не зачисляются.');
                            return;
                          }
                          handleDeposit();
                        }}
                        className="flex-1 px-4 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Пополнил
                      </button>
                      <button
                        type="button"
                        onClick={() => setDepositStatus('')}
                        className="flex-1 px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                      >
                        Очистить
                      </button>
                    </div>
                  </div>

                  {depositStatus && (
                    <div className="p-4 bg-black/30 border border-gray-700 rounded-xl text-sm text-gray-200 break-words">
                      {depositStatus}
                    </div>
                  )}
                </div>
              )}

              {depositMethod === 'telegram' && (
                <div className="bg-gray-900 border border-gray-700 rounded-xl p-4">
                  <div className="text-sm text-gray-300 font-semibold">Пополнение через Telegram</div>
                  <div className="text-gray-400 text-sm mt-1">Перейдите в бота и следуйте инструкциям.</div>
                  <a
                    className="inline-flex mt-4 px-4 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200"
                    href="https://t.me/UpBetkaBot"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Открыть @UpBetkaBot
                  </a>
                  <div className="mt-4 text-xs text-gray-500">(подходит для РФ оплат)</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-gray-800 rounded-xl p-6 w-[calc(100%-2rem)] max-w-md">
            <h3 className="text-xl font-bold mb-4">Вывод средств</h3>
            <div className="space-y-4">
              <div>
                <label className="text-gray-400 block mb-2">Сумма</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-2 bg-gray-900 rounded-lg text-white"
                  min="10"
                  max="10000"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={() => setAmount(100)} className="px-4 py-2 bg-gray-700 rounded-lg">$100</button>
                <button onClick={() => setAmount(500)} className="px-4 py-2 bg-gray-700 rounded-lg">$500</button>
                <button onClick={() => setAmount(1000)} className="px-4 py-2 bg-gray-700 rounded-lg">$1000</button>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleWithdraw}
                  className="flex-1 px-4 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Вывести
                </button>
                <button
                  onClick={() => setShowWithdrawModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Отмена
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}