import {test, BaseTest} from '../BaseTest';
import {runCleanupDomains} from '../cleanupHelpers';

// Runs once before the browser projects (see the `setup` project in playwright.config.ts).
test('Remove the domains left by earlier runs @AdminTests', ({baseURL, domain}) => {
  BaseTest.baseUrl = baseURL;
  BaseTest.domain = domain;
  runCleanupDomains();
});
