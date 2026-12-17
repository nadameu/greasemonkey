export const GOOGLE_CLIENT_ID =
  '431353915314-l3ppq7ggbsbose38u9e9ac5musl3hk8o.apps.googleusercontent.com';
export const GOOGLE_DRIVE_SCOPE =
  'https://www.googleapis.com/auth/drive.appdata';

const DRIVE_API = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3';
const GIS_URL = 'https://accounts.google.com/gsi/client';

export interface DriveConnection {
  prepare(): Promise<void>;
  isConnected(): boolean;
  connect(): Promise<void>;
  read(name: string): Promise<string | undefined>;
  write(name: string, contents: string): Promise<void>;
}

interface TokenResponse {
  access_token?: string;
  expires_in?: number | string;
  error?: string;
  error_description?: string;
}

interface GoogleIdentity {
  accounts: {
    oauth2: {
      initTokenClient(options: {
        client_id: string;
        scope: string;
        callback(response: TokenResponse): void;
      }): { requestAccessToken(options?: { prompt?: string }): void };
    };
  };
}

interface DriveFile {
  id: string;
  name: string;
}

export interface GoogleDriveDependencies {
  loadIdentity(): Promise<GoogleIdentity>;
  fetch: typeof fetch;
  clientId: string;
}

const defaultDependencies: GoogleDriveDependencies = {
  loadIdentity: loadGoogleIdentity,
  fetch: (...args) => fetch(...args),
  clientId: GOOGLE_CLIENT_ID,
};

export function createGoogleDrive(
  dependencies: GoogleDriveDependencies = defaultDependencies
): DriveConnection {
  let tokenClient:
    | ReturnType<GoogleIdentity['accounts']['oauth2']['initTokenClient']>
    | undefined;
  let accessToken: string | undefined;
  let tokenExpiresAt = 0;
  let pending: { resolve(): void; reject(error: Error): void } | undefined;
  let preparePromise: Promise<void> | undefined;

  return { prepare, isConnected, connect, read, write };

  function prepare() {
    if (tokenClient) return Promise.resolve();
    if (!preparePromise) {
      preparePromise = dependencies.loadIdentity().then(identity => {
        tokenClient = identity.accounts.oauth2.initTokenClient({
          client_id: dependencies.clientId,
          scope: GOOGLE_DRIVE_SCOPE,
          callback: onTokenResponse,
        });
      });
      preparePromise.catch(() => {
        preparePromise = undefined;
      });
    }
    return preparePromise;
  }

  function isConnected() {
    return accessToken !== undefined && Date.now() < tokenExpiresAt;
  }

  function connect() {
    if (!tokenClient) {
      return Promise.reject(
        new Error('A autorização Google ainda não está disponível.')
      );
    }
    if (pending) {
      return Promise.reject(
        new Error('Já existe uma autorização em andamento.')
      );
    }
    return new Promise<void>((resolve, reject) => {
      pending = { resolve, reject };
      try {
        tokenClient!.requestAccessToken({ prompt: 'consent' });
      } catch (error) {
        pending = undefined;
        reject(toError(error, 'Não foi possível abrir a autorização Google.'));
      }
    });
  }

  function onTokenResponse(response: TokenResponse) {
    const request = pending;
    pending = undefined;
    if (!request) return;
    if (response.error) {
      const message =
        response.error === 'popup_closed'
          ? 'A autorização foi cancelada.'
          : (response.error_description ?? response.error);
      request.reject(new Error(message));
      return;
    }
    if (!response.access_token) {
      request.reject(new Error('O Google não retornou um token de acesso.'));
      return;
    }
    const expiresIn = Number(response.expires_in);
    if (!Number.isFinite(expiresIn) || expiresIn <= 0) {
      request.reject(
        new Error('O Google retornou um prazo de autorização inválido.')
      );
      return;
    }
    accessToken = response.access_token;
    tokenExpiresAt = Date.now() + expiresIn * 1000;
    request.resolve();
  }

  async function read(name: string) {
    const file = await findFile(name);
    if (!file) return undefined;
    const response = await apiRequest(
      `${DRIVE_API}/files/${encodeURIComponent(file.id)}?alt=media`
    );
    return response.text();
  }

  async function write(name: string, contents: string) {
    const existing = await findFile(name);
    if (existing) {
      await apiRequest(
        `${DRIVE_UPLOAD_API}/files/${encodeURIComponent(existing.id)}?uploadType=media`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: contents,
        }
      );
      return;
    }

    const boundary = `gm_${crypto.randomUUID().replaceAll('-', '')}`;
    const body = [
      `--${boundary}`,
      'Content-Type: application/json; charset=UTF-8',
      '',
      JSON.stringify({ name, parents: ['appDataFolder'] }),
      `--${boundary}`,
      'Content-Type: application/json; charset=UTF-8',
      '',
      contents,
      `--${boundary}--`,
      '',
    ].join('\r\n');
    await apiRequest(
      `${DRIVE_UPLOAD_API}/files?uploadType=multipart&fields=id`,
      {
        method: 'POST',
        headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
        body,
      }
    );
  }

  async function findFile(name: string): Promise<DriveFile | undefined> {
    const response = await apiRequest(
      `${DRIVE_API}/files?spaces=appDataFolder&pageSize=1000&fields=files(id,name)`
    );
    const result = (await response.json()) as { files?: DriveFile[] };
    return result.files?.find(file => file.name === name);
  }

  async function apiRequest(url: string, init: RequestInit = {}) {
    if (!isConnected()) {
      accessToken = undefined;
      throw new Error(
        'A autorização Google expirou. Vincule a conta novamente.'
      );
    }
    const response = await dependencies.fetch(url, {
      ...init,
      headers: {
        ...init.headers,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (response.status === 401 || response.status === 403) {
      accessToken = undefined;
      tokenExpiresAt = 0;
    }
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(
        `Falha ao acessar o armazenamento privado do Google Drive (${response.status})${detail ? `: ${detail}` : ''}.`
      );
    }
    return response;
  }
}

let identityScript: Promise<GoogleIdentity> | undefined;

function loadGoogleIdentity() {
  const identity = getGoogleIdentity();
  if (identity) return Promise.resolve(identity);
  if (!identityScript) {
    identityScript = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = GIS_URL;
      script.async = true;
      script.onload = () => {
        const loadedIdentity = getGoogleIdentity();
        if (loadedIdentity) resolve(loadedIdentity);
        else reject(new Error('O serviço de autorização Google não iniciou.'));
      };
      script.onerror = () =>
        reject(
          new Error(
            'Não foi possível carregar o serviço de autorização Google.'
          )
        );
      document.head.append(script);
    });
    identityScript.catch(() => {
      identityScript = undefined;
    });
  }
  return identityScript;
}

function getGoogleIdentity() {
  return (window as Window & { google?: GoogleIdentity }).google;
}

function toError(error: unknown, fallback: string) {
  return error instanceof Error ? error : new Error(fallback);
}

export const googleDrive = createGoogleDrive();
