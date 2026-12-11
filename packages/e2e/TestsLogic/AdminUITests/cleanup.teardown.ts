import {test} from '../fixtures';
import {runCleanupDomains} from '../cleanupHelpers';

// Runs once after the browser projects (the `cleanup` project, teardown of `setup`).
test('Remove the domains this run left @AdminTests', ({server, admin}) => {
  runCleanupDomains(server, admin);
});
