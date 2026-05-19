'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { gql } from '@apollo/client';

const GET_OAUTH_URL = gql`
  mutation GetOAuthUrl($provider: String!, $userId: String) {
    getOAuthUrl(provider: $provider, userId: $userId)
  }
`;

export default function AuthPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  const handleOAuthLogin = async (provider: string) => {
    try {
      setLoading(true);
      const { apolloClientWithoutAuth } = await import('@/lib/apollo-client');
      const { data } = await apolloClientWithoutAuth.mutate({
        mutation: GET_OAUTH_URL,
        variables: { provider, userId: null },
      });
      window.location.href = data.getOAuthUrl;
    } catch (err) {
      console.error('OAuth error:', err);
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { apolloClientWithoutAuth } = await import('@/lib/apollo-client');

      if (isLogin) {
        const LOGIN_MUTATION = gql`
          mutation Login($email: String!, $password: String!) {
            login(email: $email, password: $password) {
              token
              user {
                id
                email
                name
              }
            }
          }
        `;

        const { data } = await apolloClientWithoutAuth.mutate({
          mutation: LOGIN_MUTATION,
          variables: { email, password },
        });

        localStorage.setItem('token', data.login.token);
        window.location.href = '/calendar';
      } else {
        const REGISTER_MUTATION = gql`
          mutation Register($email: String!, $password: String!, $name: String) {
            register(email: $email, password: $password, name: $name) {
              token
              user {
                id
                email
                name
              }
            }
          }
        `;

        const { data } = await apolloClientWithoutAuth.mutate({
          mutation: REGISTER_MUTATION,
          variables: { email, password, name: name || null },
        });

        localStorage.setItem('token', data.register.token);
        window.location.href = '/calendar';
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      const errorMessage = err?.message || err?.graphQLErrors?.[0]?.message || 'Authentication failed';
      setError(errorMessage);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-6">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl border border-gray-100 shadow-lg">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F4A261] via-[#E76F51] to-[#2A9D8F] flex items-center justify-center">
              <span className="text-white text-lg font-bold">⌗</span>
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome to Syncalize
          </h1>
          <p className="text-gray-500 text-sm">
            Connect your calendars to get started
          </p>
        </div>

        <form onSubmit={handleEmailAuth} className="mb-6">
          {!isLogin && (
            <div className="mb-4">
              <input
                type="text"
                placeholder="Name (optional)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400"
              />
            </div>
          )}
          <div className="mb-4">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
          </div>
          <div className="mb-4">
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
          </div>
          {error && (
            <p className="text-red-500 text-sm mb-4">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-px bg-gray-200"></div>
          <span className="text-gray-400 text-sm">or</span>
          <div className="flex-1 h-px bg-gray-200"></div>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => handleOAuthLogin('GOOGLE')}
            disabled={loading}
            className="w-full flex items-center gap-3 px-6 py-4 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-gray-700 transition-colors disabled:opacity-50"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span className="font-semibold">Continue with Google</span>
          </button>

          <button
            onClick={() => handleOAuthLogin('MICROSOFT')}
            disabled={loading}
            className="w-full flex items-center gap-3 px-6 py-4 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-gray-700 transition-colors disabled:opacity-50"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#00A4EF" d="M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zm12.6 0H12.6V0H24v11.4z"/>
            </svg>
            <span className="font-semibold">Continue with Microsoft</span>
          </button>
        </div>

        <p className="text-center text-gray-500 text-xs mt-8">
          {isLogin ? (
            <>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => { setIsLogin(false); setError(''); }}
                className="text-gray-900 font-medium hover:underline"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => { setIsLogin(true); setError(''); }}
                className="text-gray-900 font-medium hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </p>

        <p className="text-center text-gray-400 text-xs mt-4">
          By continuing, you agree to sync your calendar accounts
        </p>
      </div>
    </div>
  );
}