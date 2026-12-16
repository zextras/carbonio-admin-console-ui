import {expect, request, type Page} from '@playwright/test';
import path from 'node:path';
import projectsData from '../TestData/PlaywrightProjectsData.json';
import type {Server} from './fixtures';

const CHECKOUT = path.resolve(__dirname, '../../..');

// With the console on the Vite dev server (pnpm e2e:dev), checks that the server on that port
// serves this checkout and not another one (another worktree's dev server would be reused
// silently). Vite serves files under /@fs/ only from its own workspace and answers 403 for any
// other path, so it can read this checkout's files only if it is this checkout's server.
export async function ensureDevServerServesThisCheckout(server: Server) {
  if (server.adminUiUrl === server.adminUrl) {
    return;
  }
  const probe = `/${projectsData.baseURL.adminEndpoint}/@fs${CHECKOUT}/apps/admin-ui-bootstrap/package.json`;
  const context = await request.newContext({baseURL: server.adminUiUrl});
  try {
    const response = await context.get(probe);
    expect(
      response.ok(),
      `The dev server at ${server.adminUiUrl} does not serve ${CHECKOUT} (GET ${probe}: ${response.status()}). ` +
        "Stop the other checkout's dev server, or set ADMIN_UI_URL to this checkout's.",
    ).toBeTruthy();
  } finally {
    await context.dispose();
  }
}

// A development build shows the TanStack Query Devtools button in the bottom-right corner, over the
// NEXT and CLOSE buttons of the wizards, and the clicks land on it. Hidden on every page of a
// console served by the dev server; the deployed build does not have it.
export async function hideDevTools(page: Page, server: Server) {
  if (server.adminUiUrl === server.adminUrl) {
    return;
  }
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      const style = document.createElement('style');
      style.textContent = '.tsqd-parent-container { display: none !important; }';
      document.head.append(style);
    });
  });
}
