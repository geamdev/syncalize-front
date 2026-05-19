export const OAUTH_CALLBACK_MESSAGE_TYPE = 'syncalize:oauth-callback';

export type OAuthCallbackMessage = {
  type: typeof OAUTH_CALLBACK_MESSAGE_TYPE;
  provider: string;
  code: string;
  state?: string;
  error?: string;
};

/** When opened as a popup, send the code to the opener instead of exchanging it here. */
export function notifyOAuthOpener(
  payload: Omit<OAuthCallbackMessage, 'type'>,
): boolean {
  if (typeof window === 'undefined' || !window.opener) {
    return false;
  }

  const message: OAuthCallbackMessage = {
    type: OAUTH_CALLBACK_MESSAGE_TYPE,
    ...payload,
  };

  window.opener.postMessage(message, window.location.origin);
  window.close();
  return true;
}

export function listenForOAuthPopup(
  provider: string,
  onResult: (result: { code: string; state?: string } | { error: string }) => void,
): () => void {
  let handled = false;

  const handler = (event: MessageEvent) => {
    if (handled || event.origin !== window.location.origin) return;

    const data = event.data as OAuthCallbackMessage | undefined;
    if (!data || data.type !== OAUTH_CALLBACK_MESSAGE_TYPE || data.provider !== provider) {
      return;
    }

    handled = true;

    if (data.error) {
      onResult({ error: data.error });
      return;
    }

    if (data.code) {
      onResult({ code: data.code, state: data.state });
    }
  };

  window.addEventListener('message', handler);
  return () => window.removeEventListener('message', handler);
}

export function openOAuthPopup(url: string): Window | null {
  const width = 600;
  const height = 700;
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;

  return window.open(
    url,
    'OAuth Authorization',
    `width=${width},height=${height},left=${left},top=${top},scrollbars=yes`,
  );
}
