import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  loadSessionUser,
  loadUsers,
  saveCollection,
  saveSessionUser,
} from '../services/storageService.js';
import { DEMO_PROFILES, STORAGE_KEYS } from '../utils/constants.js';
import { generateId } from '../utils/id.js';
import { normalizeText } from '../utils/validation.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => loadUsers().items);
  const [user, setUser] = useState(() => loadSessionUser());

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEYS.SESSION) {
        setUser(loadSessionUser());
      } else if (event.key === STORAGE_KEYS.USERS) {
        setUsers(loadUsers().items);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const loginDemo = useCallback(
    (role = 'student', rememberMe = true) => {
      const template =
        DEMO_PROFILES.find((p) => p.role === role) || DEMO_PROFILES[0];
      const existing = users.find((u) => u.email === template.email) || template;
      const sessionProfile = { ...existing, rememberMe };
      setUser(sessionProfile);
      saveSessionUser(sessionProfile, rememberMe);
      return { ok: true, user: sessionProfile };
    },
    [users]
  );

  const loginWithEmail = useCallback(
    ({ email, rememberMe = true }) => {
      const cleanEmail = normalizeText(email, 120).toLowerCase();
      const found = users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (!found) {
        return {
          ok: false,
          error: 'No simulated profile matches that email. Use a Demo Quick Login or register a new demo profile.',
        };
      }
      const sessionProfile = { ...found, rememberMe };
      setUser(sessionProfile);
      saveSessionUser(sessionProfile, rememberMe);
      return { ok: true, user: sessionProfile };
    },
    [users]
  );

  const registerDemoProfile = useCallback(
    ({ name, email, role = 'student', rememberMe = true }) => {
      const cleanName = normalizeText(name, 80);
      const cleanEmail = normalizeText(email, 120).toLowerCase();

      const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (existing) {
        return {
          ok: false,
          error: 'A demo profile with this email already exists. Please sign in instead.',
        };
      }

      const newUser = {
        id: generateId('user'),
        name: cleanName,
        email: cleanEmail,
        role: role === 'admin' ? 'admin' : 'student',
        rememberMe,
        createdAt: new Date().toISOString(),
      };

      const nextUsers = [...users, newUser];
      setUsers(nextUsers);
      saveCollection(STORAGE_KEYS.USERS, nextUsers);
      setUser(newUser);
      saveSessionUser(newUser, rememberMe);
      return { ok: true, user: newUser };
    },
    [users]
  );

  const updateProfileName = useCallback(
    (nextName) => {
      if (!user) return { ok: false, error: 'Not signed in.' };
      const cleanName = normalizeText(nextName, 80);
      if (cleanName.length < 2) {
        return { ok: false, error: 'Display name must be at least 2 characters.' };
      }
      const updatedUser = { ...user, name: cleanName };
      setUser(updatedUser);
      saveSessionUser(updatedUser, user.rememberMe !== false);

      const nextUsers = users.map((u) => (u.id === user.id ? updatedUser : u));
      setUsers(nextUsers);
      saveCollection(STORAGE_KEYS.USERS, nextUsers);
      return { ok: true, user: updatedUser };
    },
    [user, users]
  );

  const logout = useCallback(() => {
    setUser(null);
    saveSessionUser(null, true);
  }, []);

  const value = useMemo(
    () => ({
      user,
      users,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      loginDemo,
      loginWithEmail,
      registerDemoProfile,
      updateProfileName,
      logout,
    }),
    [user, users, loginDemo, loginWithEmail, registerDemoProfile, updateProfileName, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
