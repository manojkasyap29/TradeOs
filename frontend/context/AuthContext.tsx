
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types';
import { api, setToken, removeToken, getToken } from '../services/apiClient';

interface LoginResponse {
  token: string;
  userId: number;
  username: string;
  role: string;
}

interface BackendUser {
  userId: number;
  username: string;
  role: string;
  phoneNumber?: string;
  addressStreet?: string;
  addressCity?: string;
  addressState?: string;
  country?: { countryId: number; countryName: string; isoCode: string };
}

function mapBackendUser(u: BackendUser): User {
  return {
    user_id: String(u.userId),
    username: u.username,
    role: u.role as Role,
    phone_number: u.phoneNumber || '',
    address_street: u.addressStreet || '',
    address_city: u.addressCity || '',
    address_state: u.addressState || '',
    country_id: u.country ? String(u.country.countryId) : '',
    port_id: (u as any).port ? String((u as any).port.portId) : '',
  };
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  signup: (userData: Omit<User, 'user_id' | 'role'> & { password: string }) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('trade_os_session');
      const token = getToken();
      if (savedUser && token) {
        const parsed = JSON.parse(savedUser);
        if (parsed && parsed.role) {
          setUser(parsed);
        } else {
          localStorage.removeItem('trade_os_session');
          removeToken();
        }
      }
    } catch {
      localStorage.removeItem('trade_os_session');
      removeToken();
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const res = await api.post<LoginResponse>('/auth/login', { username, password });
      setToken(res.token);

      // Fetch full user profile
      const backendUser = await api.get<BackendUser>(`/users/username/${res.username}`);
      const mappedUser = mapBackendUser(backendUser);

      localStorage.setItem('trade_os_session', JSON.stringify(mappedUser));
      setUser(mappedUser);
      return true;
    } catch {
      return false;
    }
  };

  const signup = async (
    userData: Omit<User, 'user_id' | 'role'> & { password: string }
  ): Promise<boolean> => {
    try {
      const res = await api.post<LoginResponse>('/auth/register', {
        username: userData.username,
        password: userData.password,
        phoneNumber: userData.phone_number,
        addressStreet: userData.address_street,
        addressCity: userData.address_city,
        addressState: userData.address_state,
        countryId: userData.country_id ? Number(userData.country_id) : null,
        portId: (userData as any).port_id ? Number((userData as any).port_id) : null,
      });
      setToken(res.token);

      const backendUser = await api.get<BackendUser>(`/users/username/${res.username}`);
      const mappedUser = mapBackendUser(backendUser);

      localStorage.setItem('trade_os_session', JSON.stringify(mappedUser));
      setUser(mappedUser);
      return true;
    } catch {
      return false;
    }
  };

  const logout = () => {
    removeToken();
    localStorage.removeItem('trade_os_session');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
