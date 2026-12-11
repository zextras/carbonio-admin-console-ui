import {execSync} from 'child_process';
import type {Account, Server} from './fixtures';

// Deletes the chats, channels and files of one account (scripts/cleanup-wsc.js).
export function runCleanupWsc(server: Server, account: Account) {
  execSync('node scripts/cleanup-wsc.js', {
    stdio: 'inherit',
    env: {
      ...process.env,
      STAGING: server.baseUrl,
      DOMAIN: server.domain,
      CLEANUP_USER: account.login,
      CLEANUP_PASSWORD: account.password,
    },
  });
}

// Deletes the test domains left by earlier runs (scripts/cleanup-domains.js).
export function runCleanupDomains(server: Server, admin: Account) {
  execSync('node scripts/cleanup-domains.js', {
    stdio: 'inherit',
    env: {
      ...process.env,
      STAGING: server.baseUrl,
      BASE_ADMIN_URL: server.adminUrl,
      DOMAIN: server.domain,
      ADMIN_LOGIN: admin.login,
      ADMIN_PASSWORD: admin.password,
    },
  });
}
