import { cn } from '../utils/cn';

interface BalanceProps {
  balanceLabel: string;
  tickets: number;
}

export function Balance({ balanceLabel, tickets }: BalanceProps) { 
  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-3 bg-gray-800 rounded-xl px-4 py-3">
        <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center">
          <svg className="w-4 h-4 text-black" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4z" clipRule="evenodd" />
            <path d="M3 8V6a1 1 0 011-1h12a1 1 0 011 1v2H3zm1 4a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1z" />
          </svg>
        </div>
        <div>
          <p className="text-gray-400 text-sm">Баланс</p>
          <p className="text-2xl font-bold">{balanceLabel}</p>
        </div>
        <div className={cn(
          "ml-2 px-3 py-1 rounded-full text-xs font-bold",
          // VIP отображаем по порогу в USD (для UI это ок)
          balanceLabel.includes('₽') ? "bg-yellow-900/30 text-yellow-400" : "bg-yellow-900/30 text-yellow-400"
        )}>
          STANDARD
        </div>
      </div>
      
      <div className="flex items-center gap-3 bg-gray-800 rounded-xl px-4 py-3">
        <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
          </svg>
        </div>
        <div>
          <p className="text-gray-400 text-sm">Билеты</p>
          <p className="text-2xl font-bold text-yellow-300">{tickets}</p>
        </div>
      </div>
    </div>
  );
}