import {test, BaseTest} from '../BaseTest';
import {runCleanupDomains} from '../cleanupHelpers';

// Runs once after the browser projects (the `cleanup` project, teardown of `setup`).
test('Remove the domains this run left @AdminTests', ({baseURL, domain}) => {
  BaseTest.baseUrl = baseURL;
  BaseTest.domain = domain;
  runCleanupDomains();
});
