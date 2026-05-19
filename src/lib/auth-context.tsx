'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { gql } from '@apollo/client';

interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  accounts?: Account[];
}

interface Account {
  id: string;
  provider: string;
  syncEnabled: boolean;
  lastSyncedAt?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithOAuth: (token: string, user: User, onSynced?: () => void) => void;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => void;
  refetchUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ME_QUERY = gql`
  query Me {
    me {
      id
      email
      name
      avatarUrl
      accounts {
        id
        provider
        syncEnabled
        lastSyncedAt
      }
    }
  }
`;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        setToken(storedToken);
      } else {
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const { apolloClient } = await import('./apollo-client');
      const { data } = await apolloClient.query({ query: ME_QUERY, fetchPolicy: 'network-only' });
      setUser(data.me);
    } catch (error: any) {
      if (error?.networkError || error?.graphQLErrors) {
        const isUnauthorized = error?.graphQLErrors?.some(
          (e: any) => e?.extensions?.code === 'UNAUTHENTICATED'
        );
        if (isUnauthorized) {
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token && !user) {
      fetchUser();
    } else if (!token) {
      setIsLoading(false);
    }
  }, [token, user]);

  const login = async (email: string, password: string) => {
    const { apolloClientWithoutAuth } = await import('./apollo-client');
    const LOGIN_MUTATION = gql`
      mutation Login($email: String!, $password: String!) {
        login(email: $email, password: $password) {
          token
          user {
            id
            email
            name
            avatarUrl
          }
        }
      }
    `;

    const { data } = await apolloClientWithoutAuth.mutate({
      mutation: LOGIN_MUTATION,
      variables: { email, password },
    });

    if (typeof window !== 'undefined') {
      localStorage.setItem('token', data.login.token);
    }
    setToken(data.login.token);
    setUser(data.login.user);
  };

  const loginWithOAuth = (token: string, user: User, onSynced?: () => void) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
    }
    setToken(token);
    setUser(user);

    const account = user?.accounts?.[0];
    if (account) {
      const SYNC_CALENDAR = gql`
        mutation SyncCalendar($accountId: String!) {
          syncCalendar(accountId: $accountId) {
            success
            eventsSynced
          }
        }
      `;

      import('./apollo-client').then(({ apolloClientWithoutAuth }) => {
        apolloClientWithoutAuth.mutate({
          mutation: SYNC_CALENDAR,
          variables: { accountId: account.id },
        }).then(() => {
          if (onSynced) onSynced();
        }).catch((err) => {
          console.error('Auto sync failed:', err);
          if (onSynced) onSynced();
        });
      });
    }
  };

  const register = async (email: string, password: string, name?: string) => {
    const { apolloClientWithoutAuth } = await import('./apollo-client');
    const REGISTER_MUTATION = gql`
      mutation Register($email: String!, $password: String!, $name: String) {
        register(email: $email, password: $password, name: $name) {
          token
          user {
            id
            email
            name
            avatarUrl
          }
        }
      }
    `;

    const { data } = await apolloClientWithoutAuth.mutate({
      mutation: REGISTER_MUTATION,
      variables: { email, password, name },
    });

    if (typeof window !== 'undefined') {
      localStorage.setItem('token', data.register.token);
    }
    setToken(data.register.token);
    setUser(data.register.user);
  };

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
    setToken(null);
    setUser(null);
  };

  const refetchUser = async () => {
    if (token) {
      await fetchUser();
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, loginWithOAuth, register, logout, refetchUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}