import {execSync} from 'child_process';
import {BaseTest} from './BaseTest';

export function runCleanupWsc() {
  execSync('node scripts/cleanup-wsc.js', {
    stdio: 'inherit',
    env: {
      ...process.env,
      STAGING: BaseTest.baseUrl || process.env.STAGING,
      DOMAIN: BaseTest.domain || process.env.DOMAIN,
      CLEANUP_USER: BaseTest.userForLogin?.login,
      CLEANUP_PASSWORD: BaseTest.userForLogin?.password,
    },
  });
}

export function runCleanupWscForUser(user: {login: string; password: string}) {
  execSync('node scripts/cleanup-wsc.js', {
    stdio: 'inherit',
    env: {
      ...process.env,
      STAGING: BaseTest.baseUrl || process.env.STAGING,
      DOMAIN: BaseTest.domain || process.env.DOMAIN,
      CLEANUP_USER: user.login,
      CLEANUP_PASSWORD: user.password,
    },
  });
}

export function runCleanupDomains() {
  const domain = BaseTest.domain || process.env.DOMAIN || BaseTest.playwrightProjectsData?.domain?.QA || 'demo.zextras.io';
  const adminLogin = (BaseTest.playwrightProjectsData?.adminUsers?.zextras?.login || 'zextras') + (domain ? '@' + domain : '');
  execSync('node scripts/cleanup-domains.js', {
    stdio: 'inherit',
    env: {
      ...process.env,
      STAGING: BaseTest.baseUrl || process.env.STAGING,
      BASE_ADMIN_URL: BaseTest.baseAdminUrl || process.env.BASE_ADMIN_URL,
      DOMAIN: domain,
      ADMIN_LOGIN: adminLogin,
      ADMIN_PASSWORD: BaseTest.playwrightProjectsData?.adminUsers?.zextras?.password || process.env.ADMIN_PASSWORD,
    },
  });
}
