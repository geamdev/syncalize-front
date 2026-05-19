'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { gql, useMutation, useQuery } from '@apollo/client';
import { listenForOAuthPopup, openOAuthPopup } from '@/lib/oauth-popup';
import Link from 'next/link';
import { Sidebar } from '@/components/sidebar';

const GET_ACCOUNTS = gql`
  query GetAccounts {
    me {
      id
      name
      email
      accounts {
        id
        provider
        syncEnabled
        lastSyncedAt
      }
    }
  }
`;

const GET_OAUTH_URL = gql`
  mutation GetOAuthUrl($provider: String!, $userId: String) {
    getOAuthUrl(provider: $provider, userId: $userId)
  }
`;

const HANDLE_OAUTH_CALLBACK = gql`
  mutation HandleOAuthCallback($provider: String!, $code: String!, $state: String) {
    handleOAuthCallback(provider: $provider, code: $code, state: $state) {
      token
      user {
        id
        email
        name
        accounts {
          id
          provider
          syncEnabled
        }
      }
    }
  }
`;

const TOGGLE_SYNC = gql`
  mutation ToggleSync($accountId: String!, $enabled: Boolean!) {
    toggleAccountSync(accountId: $accountId, enabled: $enabled) {
      id
      syncEnabled
    }
  }
`;

const SYNC_CALENDAR = gql`
  mutation SyncCalendar($accountId: String!) {
    syncCalendar(accountId: $accountId) {
      success
      eventsSynced
    }
  }
`;

interface Account {
  id: string;
  provider: string;
  syncEnabled: boolean;
  lastSyncedAt?: string;
}

const PROVIDER_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  GOOGLE: { bg: 'bg-blue-500/10', text: 'text-blue-600', border: 'border-blue-200' },
  MICROSOFT: { bg: 'bg-purple-500/10', text: 'text-purple-600', border: 'border-purple-200' },
  APPLE: { bg: 'bg-gray-500/10', text: 'text-gray-600', border: 'border-gray-200' },
};

export default function AccountsPage() {
  const { user, isLoading, token, refetchUser } = useAuth();
  const router = useRouter();
  const [codeDialogOpen, setCodeDialogOpen] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);

  const { data, refetch } = useQuery(GET_ACCOUNTS, {
    skip: !user,
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    if (!isLoading && !user && !token) {
      router.push('/auth');
    }
  }, [user, isLoading, token, router]);

  const [getOAuthUrl] = useMutation(GET_OAUTH_URL);
  const [handleOAuthCallback] = useMutation(HANDLE_OAUTH_CALLBACK);
  const [toggleSync] = useMutation(TOGGLE_SYNC);
  const [syncCalendar] = useMutation(SYNC_CALENDAR);

  const startOAuthPopup = async (provider: string, configError: string) => {
    try {
      const { data } = await getOAuthUrl({ variables: { provider, userId: user?.id } });
      const url = data.getOAuthUrl;
      setSelectedProvider(provider);

      const removeListener = listenForOAuthPopup(provider, (result) => {
        removeListener();
        if ('error' in result) {
          alert(result.error);
          return;
        }
        handleCallback(result.code, provider, result.state);
      });

      const authWindow = openOAuthPopup(url);

      setTimeout(() => {
        removeListener();
        if (authWindow && !authWindow.closed) {
          setCodeDialogOpen(true);
        }
      }, 120000);
    } catch (error) {
      console.error('Failed to get OAuth URL:', error);
      alert(configError);
    }
  };

  const handleConnectGoogle = () =>
    startOAuthPopup('GOOGLE', 'Failed to get OAuth URL. Make sure Google OAuth is configured.');

  const handleConnectMicrosoft = () =>
    startOAuthPopup('MICROSOFT', 'Failed to get OAuth URL. Make sure Microsoft OAuth is configured.');

  const handleConnectApple = () =>
    startOAuthPopup('APPLE', 'Failed to get OAuth URL. Make sure Apple OAuth is configured.');

  const handleManualCodeSubmit = () => {
    if (manualCode.trim() && selectedProvider) {
      handleCallback(manualCode.trim(), selectedProvider);
    }
  };

  const handleCallback = async (code: string, provider: string, state?: string) => {
    if (!provider) {
      console.error('handleCallback called without provider');
      alert('Provider not set. Please try connecting again.');
      return;
    }
    try {
      await handleOAuthCallback({
        variables: { provider, code, state },
      });
      await refetch();
      await refetchUser();
      setCodeDialogOpen(false);
      setManualCode('');
    } catch (error: any) {
      console.error('OAuth callback failed:', error);
      alert(error.message || 'Failed to connect account');
    }
  };

  const handleSyncAccount = async (accountId: string) => {
    try {
      await syncCalendar({ variables: { accountId } });
      await refetch();
    } catch (error) {
      console.error('Failed to sync account:', error);
    }
  };

  const handleToggleSync = async (accountId: string, currentEnabled: boolean) => {
    try {
      await toggleSync({ variables: { accountId, enabled: !currentEnabled } });
      await refetch();
    } catch (error) {
      console.error('Failed to toggle sync:', error);
    }
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case 'GOOGLE':
        return (
          <svg className="w-6 h-6" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
        );
      case 'MICROSOFT':
        return (
          <svg className="w-6 h-6" viewBox="0 0 24 24">
            <path fill="#F25022" d="M1 1h10v10H1z"/>
            <path fill="#00A4EF" d="M1 13h10v10H1z"/>
            <path fill="#7FBA00" d="M13 1h10v10H13z"/>
            <path fill="#FFB900" d="M13 13h10v10H13z"/>
          </svg>
        );
      case 'APPLE':
        return (
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .87-3.27.87-1.31 0-1.9-.86-3.27-.86-1.52 0-2 .79-3.29.79-1.31 0-2.23-.79-3.04-2.47-.85-1.73-1.68-3.6-1.68-5.82 0-3.01 1.94-5.83 4.92-5.83 1.88 0 2.86.87 3.77.87.86 0 2.03-.87 3.44-.87 1.37 0 2.46.87 3.33.87 1.99 0 4.87 2.65 4.87 5.83 0 2.96-.98 5.03-1.99 5.83z"/>
          </svg>
        );
      default:
        return null;
    }
  };

  const getProviderName = (provider: string) => {
    switch (provider) {
      case 'GOOGLE': return 'Google';
      case 'MICROSOFT': return 'Microsoft';
      case 'APPLE': return 'Apple';
      default: return provider;
    }
  };

  if (isLoading || (token && !user)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!user) return null;

  const accounts: Account[] = data?.me?.accounts || [];
  const userName = data?.me?.name || data?.me?.email?.split('@')[0] || 'User';

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-100 px-6 py-3">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-gray-700">Home</Link>
            <span>›</span>
            <span className="text-gray-900 font-medium">Accounts</span>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#F4A261] via-[#E76F51] to-[#2A9D8F] flex items-center justify-center text-2xl font-bold text-white">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{userName}</h2>
                  <p className="text-gray-500 text-sm">{data?.me?.email}</p>
                  <p className="text-gray-400 text-xs mt-1">{accounts.length} account{accounts.length !== 1 ? 's' : ''} connected</p>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-4">Connected Accounts</h3>

              {accounts.length > 0 ? (
                <div className="space-y-3">
                  {accounts.map((account, index) => {
                    const colors = PROVIDER_COLORS[account.provider] || PROVIDER_COLORS.GOOGLE;
                    return (
                      <div
                        key={account.id}
                        className={`flex items-center justify-between p-4 rounded-xl border ${colors.border} ${colors.bg}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-white border border-gray-100 flex items-center justify-center shadow-sm">
                            {getProviderIcon(account.provider)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-gray-900">{getProviderName(account.provider)}</p>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
                                {account.provider === 'GOOGLE' ? 'Gmail' : account.provider === 'MICROSOFT' ? 'Outlook' : 'iCloud'}
                              </span>
                            </div>
                            <p className="text-sm text-gray-500">
                              {account.syncEnabled ? 'Syncing enabled' : 'Syncing paused'}
                            </p>
                            {account.lastSyncedAt && (
                              <p className="text-xs text-gray-400 mt-1">
                                Last synced: {new Date(account.lastSyncedAt).toLocaleString()}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleSyncAccount(account.id)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Sync now"
                          >
                            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleToggleSync(account.id, account.syncEnabled)}
                            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                              account.syncEnabled
                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            {account.syncEnabled ? 'Syncing' : 'Paused'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 mb-4">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-gray-600 mb-2">No accounts connected yet</p>
                  <p className="text-gray-400 text-sm">Connect an account to start syncing your calendars</p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Connect New Account</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={handleConnectGoogle}
                  className="flex flex-col items-center gap-3 p-6 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-100 transition-all hover:shadow-md"
                >
                  <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center shadow-sm">
                    <svg className="w-10 h-10" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                  </div>
                  <span className="font-semibold text-gray-900">Google</span>
                </button>

                <button
                  onClick={handleConnectMicrosoft}
                  className="flex flex-col items-center gap-3 p-6 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-100 transition-all hover:shadow-md"
                >
                  <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center shadow-sm">
                    <svg className="w-10 h-10" viewBox="0 0 24 24">
                      <path fill="#F25022" d="M1 1h10v10H1z"/>
                      <path fill="#00A4EF" d="M1 13h10v10H1z"/>
                      <path fill="#7FBA00" d="M13 1h10v10H13z"/>
                      <path fill="#FFB900" d="M13 13h10v10H13z"/>
                    </svg>
                  </div>
                  <span className="font-semibold text-gray-900">Microsoft</span>
                </button>

                <button
                  onClick={handleConnectApple}
                  className="flex flex-col items-center gap-3 p-6 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-100 transition-all hover:shadow-md"
                >
                  <div className="w-16 h-16 rounded-2xl bg-black flex items-center justify-center shadow-sm">
                    <svg className="w-10 h-10 text-white" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .87-3.27.87-1.31 0-1.9-.86-3.27-.86-1.52 0-2 .79-3.29.79-1.31 0-2.23-.79-3.04-2.47-.85-1.73-1.68-3.6-1.68-5.82 0-3.01 1.94-5.83 4.92-5.83 1.88 0 2.86.87 3.77.87.86 0 2.03-.87 3.44-.87 1.37 0 2.46.87 3.33.87 1.99 0 4.87 2.65 4.87 5.83 0 2.96-.98 5.03-1.99 5.83z"/>
                    </svg>
                  </div>
                  <span className="font-semibold text-gray-900">Apple</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {codeDialogOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 w-full max-w-md shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Enter Authorization Code</h3>
            <p className="text-sm text-gray-500 mb-4">
              If the popup was closed, paste the authorization code from the URL.
            </p>
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="Paste the code from the redirect URL"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400 mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={handleManualCodeSubmit}
                className="flex-1 py-2 px-4 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-lg transition-colors"
              >
                Submit Code
              </button>
              <button
                onClick={() => setCodeDialogOpen(false)}
                className="py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}