import { useMemo, useState } from 'react';
import { cn } from '../utils/cn';

type Mode = 'login' | 'register' | 'admin';

export type AuthSubmit =
  | { mode: 'login'; email: string; password: string }
  | { mode: 'register'; email: string; username: string; password: string }
  | { mode: 'admin'; username: string; password: string };

export function AuthGate({ onSubmit }: { onSubmit: (payload: AuthSubmit) => void }) {
  const [mode, setMode] = useState<Mode>('register');

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  const title = useMemo(() => {
    if (mode === 'register') return 'Регистрация';
    if (mode === 'login') return 'Вход';
    return 'Вход администратора';
  }, [mode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === 'register' && !acceptTerms) {
      alert('Подтвердите согласие с пользовательским соглашением');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      if (mode === 'register') {
        onSubmit({ mode: 'register', email, username, password });
      } else if (mode === 'login') {
        onSubmit({ mode: 'login', email, password });
      } else {
        onSubmit({ mode: 'admin', username, password });
      }
      setIsSubmitting(false);
    }, 150);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black text-white overflow-x-hidden">
      <div className="container mx-auto px-4 py-10">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-8">
            <div className="flex items-center justify-between gap-4 mb-8">
              <div>
                <div className="text-sm tracking-widest text-gray-400">BOFORD CASINO</div>
                <h1 className="text-4xl font-black tracking-tight">{title}</h1>
                <p className="text-gray-400 mt-2">
                  Черно-белая классика. Аккаунт сохраняется на этом устройстве.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              <button
                type="button"
                onClick={() => setMode('register')}
                className={cn(
                  'px-4 py-2 rounded-lg font-semibold border transition-colors',
                  mode === 'register'
                    ? 'bg-white text-black border-white'
                    : 'bg-transparent text-gray-300 border-gray-700 hover:border-gray-500'
                )}
              >
                Регистрация
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className={cn(
                  'px-4 py-2 rounded-lg font-semibold border transition-colors',
                  mode === 'login'
                    ? 'bg-white text-black border-white'
                    : 'bg-transparent text-gray-300 border-gray-700 hover:border-gray-500'
                )}
              >
                Вход
              </button>
              <button
                type="button"
                onClick={() => setMode('admin')}
                className={cn(
                  'px-4 py-2 rounded-lg font-semibold border transition-colors',
                  mode === 'admin'
                    ? 'bg-white text-black border-white'
                    : 'bg-transparent text-gray-300 border-gray-700 hover:border-gray-500'
                )}
              >
                Админ
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {(mode === 'login' || mode === 'register') && (
                <div>
                  <label className="text-sm text-gray-400">Почта</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@mail.com"
                    className="mt-1 w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:outline-none focus:border-white"
                    required
                  />
                </div>
              )}

              {(mode === 'register' || mode === 'admin') && (
                <div>
                  <label className="text-sm text-gray-400">Логин</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={mode === 'admin' ? 'Логин администратора' : 'Ваш логин'}
                    className="mt-1 w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:outline-none focus:border-white"
                    required
                  />
                </div>
              )}

              <div>
                <label className="text-sm text-gray-400">Пароль</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'admin' ? 'Пароль администратора' : 'Минимум 4 символа'}
                  className="mt-1 w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:outline-none focus:border-white"
                  minLength={4}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || (mode === 'register' && !acceptTerms)}
                className={cn(
                  'w-full py-3 rounded-xl font-bold transition-colors',
                  isSubmitting || (mode === 'register' && !acceptTerms)
                    ? 'bg-gray-700 text-gray-300 cursor-not-allowed'
                    : 'bg-white text-black hover:bg-gray-200'
                )}
              >
                {isSubmitting ? 'Подождите…' : mode === 'register' ? 'Создать аккаунт' : 'Войти'}
              </button>

              {mode === 'register' && (
                <label className="flex items-start gap-3 text-xs text-gray-400 select-none">
                  <input
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-gray-700 bg-gray-950"
                  />
                  <span>
                    Нажимая создать аккаунт я принимаю
                    <button
                      type="button"
                      onClick={() => setShowTerms(true)}
                      className="ml-1 underline underline-offset-2 text-gray-200 hover:text-white"
                    >
                      пользовательское соглашение
                    </button>
                  </span>
                </label>
              )}

              {mode === 'register' && showTerms && (
                <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center px-4">
                  <div className="w-full max-w-3xl bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
                      <div>
                        <div className="text-sm tracking-widest text-gray-400">BOFORD</div>
                        <div className="text-xl font-bold">Пользовательское соглашение</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowTerms(false)}
                        className="px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg"
                      >
                        Закрыть
                      </button>
                    </div>

                    <div className="p-5 max-h-[70vh] overflow-y-auto text-sm text-gray-200 leading-relaxed space-y-4">
                      <p className="text-gray-300">Пожалуйста, внимательно прочтите эти соглашения, прежде чем принимать их.</p>

                      <p className="text-gray-300">Используя наши сервисы, вы подтверждаете следующее:</p>
                      <ol className="list-decimal pl-5 space-y-2 text-gray-300">
                        <li>вы заключаете с нами обязательное к исполнению соглашение и принимаете настоящие Положения и условия;</li>
                        <li>вы соглашаетесь с любыми другими условиями, правилами и положениями, применимыми к вам и опубликованными на нашем веб-сайте.</li>
                      </ol>

                      <p className="text-gray-300">Пользуясь услугами по размещению ставок, вы также подтверждаете, что:</p>
                      <ol className="list-decimal pl-5 space-y-2 text-gray-300">
                        <li>вы достигли минимального возраста, позволяющего пользоваться нашими услугами по размещению ставок в вашем штате, провинции или стране проживания;</li>
                        <li>вы не находитесь на территориях с ограниченным доступом;</li>
                        <li>вам исполнилось 18 лет;</li>
                        <li>вы играете на себя и на свои деньги;</li>
                        <li>это ваша первая/единственная регистрация;</li>
                        <li>вы не отказались от участия в азартных играх на каком-либо сайте;</li>
                        <li>вы прочитали и приняли условия;</li>
                        <li>Вы заявляете, что вся информация, предоставленная вами BOFORD CASINO, является достоверной и может быть проверена, и вы понимаете, что предоставление любой недостоверной информации приведет к аннулированию всех выигрышей в моих играх на BOFORD CASINO.</li>
                        <li>Вы осведомлены и признаёте, что BOFORD CASINO устанавливает определённые ограничения на максимальные призы, которые можно выиграть за день/неделю/месяц и/или вывести за день/неделю/месяц.</li>
                      </ol>

                      <p className="text-gray-300">
                        Мы поощряем ответственное отношение к азартным играм среди наших пользователей. Однако мы хотели бы обратить ваше внимание на то,
                        что любое использование Сервисов осуществляется исключительно по вашему желанию, усмотрению и на ваш страх и риск.
                        Используя Сервисы для ставок, вы подтверждаете, что полностью осознаёте риск потери денег при игре и несёте полную ответственность за любые такие потери.
                      </p>

                      <p className="text-gray-300">
                        Посещая любой раздел Сайта или открывая учетную запись, вы соглашаетесь со всеми пунктами Пользовательского соглашения и Общих положений и условий
                        (далее — Соглашение), Политикой конфиденциальности, Правилами ответственной игры, другими документами, а также с условиями рекламной деятельности,
                        правилами ставок, бонусами и специальными предложениями, доступными на Сайте.
                      </p>

                      <p className="text-gray-300">
                        Перед принятием условий Соглашения необходимо внимательно ознакомиться со всеми его положениями. Если вы не согласны с настоящим Соглашением,
                        вы должны покинуть сайт или прекратить его использование. Любое последующее использование сайта будет рассматриваться как ваше согласие со всеми последующими
                        положениями настоящего Соглашения.
                      </p>

                      <p className="text-gray-300">
                        Используя наши услуги по размещению ставок, вы соглашаетесь с тем, что у вас нет и не будет никаких претензий к нам или нашим партнерам,
                        директорам, должностным лицам или сотрудникам в связи с вашей игровой деятельностью и потерями.
                      </p>

                      <p className="text-gray-300">
                        Вы понимаете, что, участвуя в играх, вы рискуете потерять деньги, внесённые на ваш счёт в BOFORD CASINO.
                      </p>

                      <p className="text-gray-300">
                        В некоторых юрисдикциях азартные онлайн-игры могут быть незаконными. Вы понимаете и соглашаетесь с тем,
                        что BOFORD CASINO не может предоставить вам юридическую консультацию или гарантии законности использования вами услуг сайта.
                      </p>

                      <p className="text-gray-300">
                        Мы не утверждаем, что услуги, предоставляемые на Сайте, соответствуют требованиям законодательства в вашей юрисдикции.
                        Вы пользуетесь услугами BOFORD CASINO по своему усмотрению и на свой страх и риск, принимая решение о том,
                        является ли использование услуг Сайта законным в соответствии с действующим законодательством вашей юрисдикции.
                        Вы входите на Сайт и участвуете в играх на свой страх и риск.
                      </p>

                      <p className="text-gray-300">
                        Веб-сайты и игры предоставляются вам без каких-либо явных или подразумеваемых гарантий.
                      </p>
                    </div>

                    <div className="px-5 py-4 border-t border-gray-800 flex flex-col sm:flex-row gap-3 justify-end">
                      <button
                        type="button"
                        onClick={() => setShowTerms(false)}
                        className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg"
                      >
                        Закрыть
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAcceptTerms(true);
                          setShowTerms(false);
                        }}
                        className="px-4 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200"
                      >
                        Принять
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="text-xs text-gray-500 leading-relaxed">
                Есть вопрос? Напишите нам в Telegram @UpBetkaBot
              </div>
            </form>
          </div>

          <div className="bg-black/40 border border-gray-800 rounded-2xl p-8">
            <h2 className="text-2xl font-bold mb-4">Что доступно</h2>
            <ul className="space-y-3 text-gray-300">
              <li className="flex gap-3">
                <div className="w-2 h-2 bg-white rounded-full mt-2" />
                <span>Слоты с анимацией и ставками</span>
              </li>
              <li className="flex gap-3">
                <div className="w-2 h-2 bg-white rounded-full mt-2" />
                <span>Blackjack против дилера</span>
              </li>
              <li className="flex gap-3">
                <div className="w-2 h-2 bg-white rounded-full mt-2" />
                <span>Розыгрыш: билеты на приз $1200 (1 билет раз в 24 часа)</span>
              </li>
              <li className="flex gap-3">
                <div className="w-2 h-2 bg-white rounded-full mt-2" />
                <span>Аккаунт и прогресс сохраняются на этом устройстве</span>
              </li>
            </ul>

            <div className="mt-8 p-5 bg-gray-950 border border-gray-800 rounded-xl">
              <div className="text-sm text-gray-400">Подсказка</div>
              <div className="font-semibold">Обязательно запоминайте свои данные.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
