import { createContext, useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import {
  isFirebaseClientEnabled,
  firebaseLoginEmail,
  firebaseRegisterEmail,
  firebaseLoginGoogle,
  firebaseLogout,
} from '../services/firebase';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [serverFirebaseEnabled, setServerFirebaseEnabled] = useState(false);

  const loadCurrentUser = useCallback(async () => {
    const token = localStorage.getItem('eventify_token');
    if (!token) {
      setUser(null);
      try {
        const { data } = await api.get('/health');
        setServerFirebaseEnabled(Boolean(data.integrations?.firebaseAuth));
      } catch {
        setServerFirebaseEnabled(false);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setServerFirebaseEnabled(Boolean(data.authConfig?.firebaseEnabled));
    } catch {
      localStorage.removeItem('eventify_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  const login = async ({ email, password }) => {
    if (isFirebaseClientEnabled && serverFirebaseEnabled) {
      const idToken = await firebaseLoginEmail(email, password);
      const { data } = await api.post('/auth/firebase', { idToken });
      localStorage.setItem('eventify_token', data.token);
      setUser(data.user);
      return data.user;
    }

    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('eventify_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async ({ name, email, password, accountType }) => {
    if (isFirebaseClientEnabled && serverFirebaseEnabled) {
      const idToken = await firebaseRegisterEmail(email, password);
      const { data } = await api.post('/auth/firebase', {
        idToken,
        name,
        accountType,
      });
      localStorage.setItem('eventify_token', data.token);
      setUser(data.user);
      return data.user;
    }

    const { data } = await api.post('/auth/register', {
      name,
      email,
      password,
      accountType,
    });
    localStorage.setItem('eventify_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const loginWithGoogle = async (accountType = 'user') => {
    const { idToken, name } = await firebaseLoginGoogle();
    const { data } = await api.post('/auth/firebase', {
      idToken,
      name,
      accountType,
    });
    localStorage.setItem('eventify_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      if (localStorage.getItem('eventify_token')) {
        await api.post('/auth/logout').catch(() => {});
      }
      await firebaseLogout().catch(() => {});
    } finally {
      localStorage.removeItem('eventify_token');
      setUser(null);
    }
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        firebaseEnabled: isFirebaseClientEnabled,
        login,
        register,
        loginWithGoogle,
        logout,
        updateUserState,
        refreshUser: loadCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
