import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createGoogleDrive,
  GOOGLE_CLIENT_ID,
  GOOGLE_DRIVE_SCOPE,
  type GoogleDriveDependencies,
} from '../src/google_drive';

describe('conexão Google Drive', () => {
  let tokenCallback:
    | ((response: {
        access_token?: string;
        expires_in?: number | string;
        error?: string;
      }) => void)
    | undefined;
  let requestAccessToken: ReturnType<typeof vi.fn>;
  let dependencies: GoogleDriveDependencies;

  beforeEach(() => {
    tokenCallback = undefined;
    requestAccessToken = vi.fn();
    dependencies = {
      clientId: GOOGLE_CLIENT_ID,
      loadIdentity: vi.fn(async () => ({
        accounts: {
          oauth2: {
            initTokenClient: vi.fn(options => {
              tokenCallback = options.callback;
              return { requestAccessToken };
            }),
          },
        },
      })),
      fetch: vi.fn(),
    };
  });

  it('usa somente appDataFolder para localizar e ler/criar arquivos', async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ files: [{ id: 'file-1', name: 'state.json' }] })
        )
      )
      .mockResolvedValueOnce(new Response('{"state":1}'))
      .mockResolvedValueOnce(new Response(JSON.stringify({ files: [] })))
      .mockResolvedValueOnce(new Response('{"id":"new-file"}'));
    dependencies.fetch = fetch;
    requestAccessToken.mockImplementation(() =>
      tokenCallback?.({ access_token: 'access-token', expires_in: 3600 })
    );
    const drive = createGoogleDrive(dependencies);

    await drive.prepare();
    await drive.connect();
    expect(drive.isConnected()).toBe(true);

    expect(await drive.read('state.json')).toBe('{"state":1}');
    await drive.write('state.json', '{"state":2}');

    const init = vi.mocked(dependencies.loadIdentity).mock.results[0]!.value;
    const identity = await init;
    expect(identity.accounts.oauth2.initTokenClient).toHaveBeenCalledWith(
      expect.objectContaining({
        client_id: GOOGLE_CLIENT_ID,
        scope: GOOGLE_DRIVE_SCOPE,
      })
    );
    expect(GOOGLE_DRIVE_SCOPE).toBe(
      'https://www.googleapis.com/auth/drive.appdata'
    );
    expect(fetch.mock.calls.map(([url]) => String(url))).toEqual([
      expect.stringContaining('spaces=appDataFolder'),
      expect.stringContaining('/files/file-1?alt=media'),
      expect.stringContaining('spaces=appDataFolder'),
      expect.stringContaining('uploadType=multipart'),
    ]);
    expect(fetch.mock.calls[0]?.[1]?.headers).toMatchObject({
      Authorization: 'Bearer access-token',
    });
    expect(fetch.mock.calls[3]?.[1]?.body).toContain(
      '"parents":["appDataFolder"]'
    );
  });

  it('não marca conexão quando o usuário fecha a janela de autorização', async () => {
    requestAccessToken.mockImplementation(() =>
      tokenCallback?.({ error: 'popup_closed' })
    );
    const drive = createGoogleDrive(dependencies);
    await drive.prepare();

    await expect(drive.connect()).rejects.toThrow(
      'A autorização foi cancelada.'
    );
    expect(drive.isConnected()).toBe(false);
  });

  it('remove o estado conectado quando o Drive rejeita o token', async () => {
    requestAccessToken.mockImplementation(() =>
      tokenCallback?.({ access_token: 'revoked-token', expires_in: 3600 })
    );
    dependencies.fetch = vi.fn(
      async () => new Response('Unauthorized', { status: 401 })
    );
    const drive = createGoogleDrive(dependencies);
    await drive.prepare();
    await drive.connect();

    await expect(drive.read('state.json')).rejects.toThrow(
      'armazenamento privado do Google Drive (401)'
    );
    expect(drive.isConnected()).toBe(false);
  });
});
