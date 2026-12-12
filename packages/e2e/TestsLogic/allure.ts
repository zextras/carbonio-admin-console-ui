import {parentSuite, severity, suite} from 'allure-js-commons/sync';

const adminSuites = {
  dashboard: 'Admin. Dashboard',
  domains: 'Admin. Domains',
  storage: 'Admin. Storage',
  helpCenter: 'Admin. Help Center',
  mailTransferAgent: 'Admin. Mail Transfer Agent',
} as const;

// Labels the Allure report groups by. Call it in the beforeEach of a spec file.
export function adminSuite(area: keyof typeof adminSuites) {
  suite(adminSuites[area]);
}

export function smokeSuite() {
  parentSuite('Smoke');
  severity('blocker');
}
