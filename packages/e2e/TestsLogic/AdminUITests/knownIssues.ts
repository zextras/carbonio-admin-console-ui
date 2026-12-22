// Reasons for admin tests that cannot pass against the current admin console and
// test environment for causes outside this repository.
//
// - test.fixme(true, reason): the test cannot run here (missing feature, environment
//   configuration, license). Remove the call when the cause is gone.
// - test.fail(true, reason): a known product bug. Playwright reports the test as
//   failing as soon as the bug is fixed; then remove the call.

// Environment and license

export const TrialLicenseRequired =
  'The banner and badge are shown only with a trial license; the test environment has a regular one.';

// Known admin console bugs

export const AccountConfigHidesChatAndFiles =
  'CO-5032: useCosDetail drops cos[0]._attrs.edition, hiding the Chat section and Files switch on the account Configuration tab when enforceSubscriptionRequirements is enabled.';

// Known bugs in other components

export const DarkModeOverriddenByUserPreference =
  'CO-5035: the shell gives the account carbonioPrefDarkMode priority over the domain and global carbonioWebUiDarkMode, and every account has one (the default COS sets auto, and the test user is set to disabled), so enabling dark mode in White-label Settings has no effect.';

// How long the check of a known issue waits for what the bug keeps from showing. The check is the canary of
// its fix, so while the bug is there it only costs time. One second is enough for what comes with the render
// of its screen; what arrives with a later request, or may, waits KnownIssueLateTimeout.
export const KnownIssueTimeout = 1_000;
export const KnownIssueLateTimeout = 5_000;
