// Reasons for admin tests that cannot pass against the current admin console and
// test environment for causes outside this repository.
//
// - test.fixme(true, reason): the test cannot run here (missing feature, environment
//   configuration, license). Remove the call when the cause is gone.
// - test.fail(true, reason): a known admin console bug. Playwright reports the test as
//   failing as soon as the bug is fixed; then remove the call.

// Environment and license

export const TrialLicenseRequired =
  'The banner and badge are shown only with a trial license; the test environment has a regular one.';

// Known admin console bugs

export const AccountConfigHidesChatAndFiles =
  'CO-5032: useCosDetail drops cos[0]._attrs.edition, hiding the Chat section and Files switch on the account Configuration tab when enforceSubscriptionRequirements is enabled.';
