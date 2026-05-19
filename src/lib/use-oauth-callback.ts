'use client';

import { useEffect, useRef } from 'react';
import { ReadonlyURLSearchParams } from 'next/navigation';
import { notifyOAuthOpener } from './oauth-popup';

const processedCodes = new Set<string>();

type OAuthCallbackHandlers = {
  onCode: (code: string, state?: string) => void;
  onError: (message: string) => void;
  onMissingCode: () => void;
};

export function useOAuthCallback(
  provider: string,
  searchParams: ReadonlyURLSearchParams,
  { onCode, onError, onMissingCode }: OAuthCallbackHandlers,
) {
  const processedRef = useRef(false);

  useEffect(() => {
    const code = searchParams.get('code');
    const state = searchParams.get('state') ?? undefined;
    const errorParam = searchParams.get('error');

    if (errorParam) {
      if (notifyOAuthOpener({ provider, code: '', error: errorParam })) {
        return;
      }
      onError(errorParam);
      return;
    }

    if (!code) {
      onMissingCode();
      return;
    }

    if (processedCodes.has(code)) {
      return;
    }
    processedCodes.add(code);

    if (notifyOAuthOpener({ provider, code, state })) {
      return;
    }

    if (processedRef.current) {
      return;
    }
    processedRef.current = true;
    onCode(code, state);
  }, [provider, searchParams, onCode, onError, onMissingCode]);
}
