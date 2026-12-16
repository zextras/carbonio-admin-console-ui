import {expect, request, type Cookie, type Page} from '@playwright/test';
import type {Account, Server} from './fixtures';

// A logged-in state handed to browser.newPage() in memory: nothing is written to disk.
type SessionState = {
  cookies: Array<Cookie>;
  origins: Array<{origin: string; localStorage: Array<{name: string; value: string}>}>;
};

// The end-user app identifies the browser by this value; every test user shares it.
const DEVICE_UUID = 'd6cf3e49-1e91-48c2-813d-1733454d1731';

function sessionCookie(name: string, value: string, host: string, httpOnly: boolean, secure = httpOnly): Cookie {
  return {
    name,
    value,
    domain: host,
    path: '/',
    expires: -1,
    httpOnly,
    secure,
    sameSite: 'Lax',
  };
}

// Whether the admin auth cookie can be Secure. Cookies belong to the host, not the port, so a
// token from adminUrl also works on the dev server (adminUiUrl, http://localhost:3001); over http
// it must not be Secure, or WebKit does not send it.
export function adminCookieSecure(server: Server): boolean {
  return new URL(server.adminUiUrl).protocol === 'https:';
}

// Logs in to the admin console's SOAP API and returns the auth token.
export async function adminToken(server: Server, account: Account): Promise<string> {
  const context = await request.newContext({baseURL: server.adminUrl});
  try {
    const response = await context.post('/service/admin/soap/AuthRequest', {
      data: {
        Body: {
          AuthRequest: {
            _jsns: 'urn:zimbraAdmin',
            csrfTokenSecured: '1',
            persistAuthTokenCookie: '1',
            account: {by: 'name', _content: account.login},
            password: {_content: account.password},
          },
        },
      },
    });
    expect(
      response.ok(),
      `Admin login request for ${account.login} failed: ${response.status()} ${(await response.text()).slice(0, 300)}`,
    ).toBeTruthy();
    const body = JSON.parse((await response.body()).toString());
    return String(body.Body.AuthResponse.authToken[0]._content);
  } finally {
    await context.dispose();
  }
}

// Logs in to the end-user app and returns its auth tokens: [ZX_AUTH_TOKEN, ZM_AUTH_TOKEN].
export async function userTokens(server: Server, account: Account): Promise<[string, string]> {
  const context = await request.newContext({baseURL: server.baseUrl});
  try {
    const response = await context.post('/zx/auth/v2/login', {
      data: {auth_method: 'password', user: account.login, password: account.password},
    });
    expect(response.ok(), `Login request for ${account.login} failed`).toBeTruthy();
    let zxToken = '';
    let zmToken = '';
    for (const header of response.headersArray()) {
      if (header.name !== 'set-cookie') {
        continue;
      }
      const zxMatch = /ZX_AUTH_TOKEN=([^;]*)/.exec(header.value);
      if (zxMatch) {
        zxToken = zxMatch[1];
      }
      const zmMatch = /ZM_AUTH_TOKEN=([^;]*)/.exec(header.value);
      if (zmMatch) {
        zmToken = zmMatch[1];
      }
    }
    expect(zxToken, `Missing ZX_AUTH_TOKEN cookie for ${account.login}`).toBeTruthy();
    expect(zmToken, `Missing ZM_AUTH_TOKEN cookie for ${account.login}`).toBeTruthy();
    return [zxToken, zmToken];
  } finally {
    await context.dispose();
  }
}

export function adminStorageState(server: Server, token: string): SessionState {
  const host = new URL(server.adminUiUrl).hostname;
  return {
    cookies: [
      sessionCookie('UI', 'iris', host, false),
      sessionCookie('ZM_ADMIN_AUTH_TOKEN', token, host, true, adminCookieSecure(server)),
    ],
    origins: [{origin: server.adminUiUrl, localStorage: [{name: 'i18nextLng', value: 'en-US'}]}],
  };
}

export function userStorageState(server: Server, tokens: [string, string]): SessionState {
  const host = new URL(server.baseUrl).hostname;
  return {
    cookies: [
      sessionCookie('UI', 'iris', host, false),
      sessionCookie('ZX_AUTH_TOKEN', tokens[0], host, true),
      sessionCookie('ZM_AUTH_TOKEN', tokens[1], host, true),
    ],
    origins: [
      {
        origin: server.baseUrl,
        localStorage: [
          {name: 'device-uuid', value: DEVICE_UUID},
          {name: 'i18nextLng', value: 'en-US'},
        ],
      },
    ],
  };
}

// Makes an open page belong to the given account: replaces its cookies with a fresh login and
// loads the end-user app.
export async function signInAs(page: Page, server: Server, account: Account) {
  const tokens = await userTokens(server, account);
  await page.context().clearCookies();
  await page.context().addCookies(userStorageState(server, tokens).cookies);
  await page.goto(server.baseUrl);
}
