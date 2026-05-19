'use client';

import { Suspense, useCallback, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { gql } from '@apollo/client';
import { useAuth } from '@/lib/auth-context';
import { useOAuthCallback } from '@/lib/use-oauth-callback';

const HANDLE_OAUTH_CALLBACK = gql`
  mutation HandleOAuthCallback($provider: String!, $code: String!, $state: String) {
    handleOAuthCallback(provider: $provider, code: $code, state: $state) {
      token
      user {
        id
        email
        name
        avatarUrl
        accounts {
          id
          provider
          syncEnabled
        }
      }
    }
  }
`;

function MicrosoftCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { loginWithOAuth } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(true);

  const handleCallback = useCallback(async (code: string, state?: string) => {
    try {
      const { apolloClientWithoutAuth } = await import('@/lib/apollo-client');
      const { data } = await apolloClientWithoutAuth.mutate({
        mutation: HANDLE_OAUTH_CALLBACK,
        variables: { provider: 'MICROSOFT', code, state },
      });

      if (typeof window !== 'undefined') {
        localStorage.setItem('token', data.handleOAuthCallback.token);
      }

      const user = data.handleOAuthCallback.user;
      loginWithOAuth(data.handleOAuthCallback.token, user);

      router.push('/');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to complete authentication';
      setError(message);
      setIsProcessing(false);
    }
  }, [loginWithOAuth, router]);

  useOAuthCallback('MICROSOFT', searchParams, {
    onCode: handleCallback,
    onError: (message) => {
      setError(message);
      setIsProcessing(false);
    },
    onMissingCode: () => setIsProcessing(false),
  });

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-500 mb-4">Authentication Failed</h1>
          <p className="text-slate-400 mb-4">{error}</p>
          <button
            type="button"
            onClick={() => router.push('/auth')}
            className="text-blue-400 hover:underline"
          >
            Back to login
          </button>
        </div>
      </div>
    );
  }

  if (isProcessing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Completing authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <div className="text-center">
        <p className="text-slate-400">Redirecting...</p>
      </div>
    </div>
  );
}

export default function MicrosoftCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-900">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400">Loading...</p>
          </div>
        </div>
      }
    >
      <MicrosoftCallbackContent />
    </Suspense>
  );
}
