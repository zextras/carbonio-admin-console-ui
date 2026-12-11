import {allure} from 'allure-playwright';

const adminSuites = {
  dashboard: 'Admin. Dashboard',
  domains: 'Admin. Domains',
  storage: 'Admin. Storage',
  helpCenter: 'Admin. Help Center',
  mailTransferAgent: 'Admin. Mail Transfer Agent',
} as const;

// Labels the Allure report groups by. Call it in the beforeEach of a spec file.
export function adminSuite(area: keyof typeof adminSuites) {
  allure.suite(adminSuites[area]);
}

export function smokeSuite() {
  allure.parentSuite('Smoke');
  allure.severity('blocker');
}
