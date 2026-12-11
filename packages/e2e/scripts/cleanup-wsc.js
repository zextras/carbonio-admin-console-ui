const path = require('path');
const baseURL = (process.env.STAGING || process.env.BASE_URL || 'https://gb-dt-r8-srv2.demo.zextras.io/').replace(/\/?$/, '/');

let cleanupUser = process.env.CLEANUP_USER;
let cleanupPassword = process.env.CLEANUP_PASSWORD;
if (!cleanupUser || !cleanupPassword) {
  const config = require(path.join(__dirname, '..', 'TestData', 'PlaywrightProjectsData.json'));
  const domain = process.env.DOMAIN || config.domain?.QA || 'demo.zextras.io';
  cleanupUser = (cleanupUser || config.users?.logins?.[0] || 'test100') + (cleanupUser && cleanupUser.includes('@') ? '' : '@' + domain);
  cleanupPassword = cleanupPassword || config.users?.password || '';
}

async function loginAndGetCookies() {
  const res = await fetch(baseURL + 'zx/auth/v2/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ auth_method: 'password', user: cleanupUser, password: cleanupPassword }),
    redirect: 'manual',
  });
  if (!res.ok) return null;
  const setCookie = res.headers.get('set-cookie');
  const list = setCookie ? (res.headers.getSetCookie ? res.headers.getSetCookie() : setCookie.split(/,\s*(?=\w+=)/).map(s => s.split(';')[0].trim())) : [];
  return Array.isArray(list) ? list.join('; ') : setCookie || '';
}

async function cleanup(cookieHeader) {
  const headers = { 'Content-Type': 'application/json', 'Cookie': cookieHeader };
  const rest = baseURL + 'zx/team/v22/';
  const wsc = baseURL + 'services/chats/';

  const convRes = await fetch(rest + 'getConversations', { method: 'POST', headers, body: '{}' });
  const convBody = convRes.ok ? await convRes.json() : {};
  const conversations = convBody.conversations ?? [];
  for (const c of conversations) {
    if (c.id) await fetch(rest + 'deleteConversation', { method: 'POST', headers, body: JSON.stringify({ conversation_id: c.id }) });
  }

  const roomsRes = await fetch(wsc + 'rooms?extraFields=members&extraFields=settings', { headers });
  const rooms = roomsRes.ok ? await roomsRes.json() : [];
  const list = Array.isArray(rooms) ? rooms : [];
  for (const room of list) {
    if (room.id) await fetch(wsc + 'rooms/' + room.id, { method: 'DELETE', headers });
  }
}

(async () => {
  try {
    const cookie = await loginAndGetCookies();
    if (!cookie) {
      console.warn('cleanup-wsc: login failed, skip cleanup');
      process.exit(0);
    }
    await cleanup(cookie);
  } catch (e) {
    console.warn('cleanup-wsc:', e.message);
  }
  process.exit(0);
})();
