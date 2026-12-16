import {test} from '../fixtures';
import {runCleanupDomains} from '../cleanupHelpers';
import {ensureDevServerServesThisCheckout} from '../devServer';
import {ensureTestEnvironment} from '../setupEnvironment';

// Runs once before the browser projects (see the `setup` project in playwright.config.ts).
test('Prepare test environment and remove leftover domains @AdminTests', async ({server, admin}) => {
  await ensureDevServerServesThisCheckout(server);
  await ensureTestEnvironment(server, admin);
  runCleanupDomains(server, admin);
});
