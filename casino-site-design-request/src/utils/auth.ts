import { loadFromStorage, saveToStorage, nowMs, formatRuDate } from './storage';

export type Account = {
  id: string;
  username: string;
  email: string;
  password: string;
  balance: number;
  tickets: number;
  createdAtMs: number;
  lastLoginAtMs: number | null;
};

export type Session = {
  accountId: string;
  isAdmin: boolean;
  startedAtMs: number;
} | null;

const ACCOUNTS_KEY = 'boford_accounts_v1';
const SESSION_KEY = 'boford_session_v1';

export const ADMIN_CREDENTIALS = {
  username: 'BOSSBOF',
  password: 'Bofordiboss105105',
};

export function loadAccounts(): Account[] {
  return loadFromStorage<Account[]>(ACCOUNTS_KEY, []);
}

export function saveAccounts(accounts: Account[]) {
  saveToStorage(ACCOUNTS_KEY, accounts);
}

export function loadSession(): Session {
  return loadFromStorage<Session>(SESSION_KEY, null);
}

export function saveSession(session: Session) {
  saveToStorage(SESSION_KEY, session);
}

export function findAccountByEmail(accounts: Account[], email: string): Account | undefined {
  return accounts.find(a => a.email.toLowerCase() === email.toLowerCase());
}

export function findAccountByUsername(accounts: Account[], username: string): Account | undefined {
  return accounts.find(a => a.username.toLowerCase() === username.toLowerCase());
}

export function createAccount(params: { username: string; email: string; password: string }): Account {
  const t = nowMs();
  return {
    id: `u_${t}_${Math.floor(Math.random() * 10000)}`,
    username: params.username.trim(),
    email: params.email.trim(),
    password: params.password,
    balance: 0,
    tickets: 0,
    createdAtMs: t,
    lastLoginAtMs: null,
  };
}

export function touchLastLogin(account: Account): Account {
  return { ...account, lastLoginAtMs: nowMs() };
}

export function accountLastLoginRuDate(account: Account): string {
  if (!account.lastLoginAtMs) return '';
  return formatRuDate(account.lastLoginAtMs);
}
