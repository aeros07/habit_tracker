import { AuthUser } from '../types';

export interface StoredUserAccount {
  user: AuthUser;
  passwordHash: string;
}

const STORAGE_USERS_KEY = 'habitmaster_auth_users';
const STORAGE_CURRENT_USER_KEY = 'habitmaster_current_user';

export const DEMO_USER: AuthUser = {
  id: 'user_demo_1',
  name: 'Habit Explorer',
  email: 'demo@habitflow.com',
  avatar: '🚀',
  focusGoal: 'Produktivitas & Kesehatan',
  role: 'pro',
  createdAt: '2026-01-01'
};

const DEFAULT_USERS: StoredUserAccount[] = [
  {
    user: DEMO_USER,
    passwordHash: 'password123' // Stored locally for mock/local authentication
  },
  {
    user: {
      id: 'user_sarah_2',
      name: 'Sarah Pratama',
      email: 'sarah@example.com',
      avatar: '🌸',
      focusGoal: 'Belajar & Mindfulness',
      role: 'user',
      createdAt: '2026-02-15'
    },
    passwordHash: 'sarah123'
  }
];

export function getStoredAccounts(): StoredUserAccount[] {
  try {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_USERS;
  }
}

export function saveStoredAccounts(accounts: StoredUserAccount[]) {
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(accounts));
}

export function getCurrentUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_CURRENT_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setCurrentUser(user: AuthUser | null) {
  if (user) {
    localStorage.setItem(STORAGE_CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_CURRENT_USER_KEY);
  }
}

export function loginUser(email: string, password: string): { success: boolean; error?: string; user?: AuthUser } {
  const accounts = getStoredAccounts();
  const cleanEmail = email.trim().toLowerCase();
  
  const found = accounts.find(
    (acc) => acc.user.email.toLowerCase() === cleanEmail
  );

  if (!found) {
    return { success: false, error: 'Email belum terdaftar. Silakan daftar akun baru.' };
  }

  if (found.passwordHash !== password) {
    return { success: false, error: 'Kata sandi tidak sesuai. Silakan coba lagi.' };
  }

  setCurrentUser(found.user);
  return { success: true, user: found.user };
}

export function registerUser(data: {
  name: string;
  email: string;
  password: string;
  avatar?: string;
  focusGoal?: string;
}): { success: boolean; error?: string; user?: AuthUser } {
  const accounts = getStoredAccounts();
  const cleanEmail = data.email.trim().toLowerCase();

  if (!data.name.trim()) {
    return { success: false, error: 'Nama lengkap wajib diisi.' };
  }

  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, error: 'Format email tidak valid.' };
  }

  if (!data.password || data.password.length < 6) {
    return { success: false, error: 'Kata sandi minimal 6 karakter.' };
  }

  const exists = accounts.some(
    (acc) => acc.user.email.toLowerCase() === cleanEmail
  );

  if (exists) {
    return { success: false, error: 'Email sudah terdaftar. Silakan langsung masuk.' };
  }

  const newUser: AuthUser = {
    id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name: data.name.trim(),
    email: cleanEmail,
    avatar: data.avatar || '✨',
    focusGoal: data.focusGoal || 'Produktivitas & Konsistensi',
    role: 'user',
    createdAt: new Date().toISOString().split('T')[0]
  };

  accounts.push({
    user: newUser,
    passwordHash: data.password
  });

  saveStoredAccounts(accounts);
  setCurrentUser(newUser);

  return { success: true, user: newUser };
}

export function loginAsGuest(): AuthUser {
  const guestUser: AuthUser = {
    id: `guest_${Date.now()}`,
    name: 'Tamu (Guest Explorer)',
    email: 'guest@habitflow.local',
    avatar: '⚡',
    focusGoal: 'Uji Coba Fitur Instan',
    role: 'user',
    createdAt: new Date().toISOString().split('T')[0]
  };
  setCurrentUser(guestUser);
  return guestUser;
}

export function logoutUser() {
  setCurrentUser(null);
}

export function resetPassword(email: string, newPassword: string): { success: boolean; error?: string } {
  const accounts = getStoredAccounts();
  const cleanEmail = email.trim().toLowerCase();
  const idx = accounts.findIndex((acc) => acc.user.email.toLowerCase() === cleanEmail);

  if (idx === -1) {
    return { success: false, error: 'Email tidak ditemukan dalam sistem.' };
  }

  if (!newPassword || newPassword.length < 6) {
    return { success: false, error: 'Kata sandi baru minimal 6 karakter.' };
  }

  accounts[idx].passwordHash = newPassword;
  saveStoredAccounts(accounts);
  return { success: true };
}
