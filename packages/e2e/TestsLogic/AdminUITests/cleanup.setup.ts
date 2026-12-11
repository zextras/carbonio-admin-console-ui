import {test} from '../fixtures';
import {runCleanupDomains} from '../cleanupHelpers';

// Runs once before the browser projects (see the `setup` project in playwright.config.ts).
test('Remove the domains left by earlier runs @AdminTests', ({server, admin}) => {
  runCleanupDomains(server, admin);
});
