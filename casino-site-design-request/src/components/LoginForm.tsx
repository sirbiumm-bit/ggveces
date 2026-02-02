import { useState } from 'react';
import { cn } from '../utils/cn';

interface LoginFormProps {
  onLogin: (email: string) => void;
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setIsSubmitting(true);
      // Simulate API call
      setTimeout(() => {
        onLogin(email);
        setIsSubmitting(false);
      }, 500);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Введите вашу почту"
        className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-white min-w-64"
        required
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className={cn(
          "px-6 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors",
          isSubmitting && "opacity-50 cursor-not-allowed"
        )}
      >
        {isSubmitting ? 'Вход...' : 'Войти'}
      </button>
    </form>
  );
}