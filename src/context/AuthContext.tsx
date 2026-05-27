import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Cross-platform storage wrapper
const storage = {
  getItem: async (key: string): Promise<string | null> => {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
    return AsyncStorage.getItem(key);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
      return;
    }
    return AsyncStorage.setItem(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
      return;
    }
    return AsyncStorage.removeItem(key);
  },
};

interface User {
  id: string;
  email: string;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  resetPassword: (email: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'user';
const EMAIL_KEY = 'userEmail';

async function getStoredUser(): Promise<User | null> {
  try {
    const stored = await storage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

async function setStoredUser(user: User | null): Promise<void> {
  try {
    if (user) {
      await storage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      await storage.removeItem(STORAGE_KEY);
    }
  } catch (e) {
    console.error('Storage error:', e);
  }
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getStoredUser().then((storedUser) => {
      setUser(storedUser);
      setIsLoading(false);
    });
  }, []);

  const login = useCallback(
    async (email: string, password: string, rememberMe: boolean) => {
      setIsLoading(true);
      try {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        const newUser: User = {
          id: Date.now().toString(),
          email,
          name: email.split('@')[0],
        };
        setUser(newUser);
        await setStoredUser(newUser);
        if (rememberMe) {
          await storage.setItem(EMAIL_KEY, email);
        }
      } catch (error) {
        throw new Error('Login failed. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const signup = useCallback(
    async (email: string, password: string, name: string) => {
      setIsLoading(true);
      try {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        const newUser: User = {
          id: Date.now().toString(),
          email,
          name,
        };
        setUser(newUser);
        await setStoredUser(newUser);
      } catch (error) {
        throw new Error('Signup failed. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    setUser(null);
    await setStoredUser(null);
    await storage.removeItem(EMAIL_KEY);
  }, []);

  const resetPassword = useCallback(
    async (email: string) => {
      setIsLoading(true);
      try {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        console.log('Password reset email sent to:', email);
      } catch (error) {
        throw new Error('Failed to send reset email. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const loginWithGoogle = useCallback(async () => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const googleUser: User = {
        id: `google_${Date.now()}`,
        email: 'user@gmail.com',
        name: 'Google User',
      };
      setUser(googleUser);
      await setStoredUser(googleUser);
    } catch (error) {
      throw new Error('Google login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    signup,
    logout,
    resetPassword,
    loginWithGoogle,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
