// Reasons for admin tests that cannot pass against the current admin console and
// test environment for causes outside this repository.
//
// - test.fixme(true, reason): the test cannot run here (missing feature, environment
//   configuration, license). Remove the call when the cause is gone.
// - test.fail(true, reason): a known admin console bug. Playwright reports the test as
//   failing as soon as the bug is fixed; then remove the call.

// Environment and license

export const LoginAsUserUnavailable =
  '"LOGIN AS USER" (formerly "VIEW MAIL") is hidden: in advanced mode the admin console ' +
  'requires the ZxAdmin getUserLoginAs action, which the deployed backend does not have ' +
  '(UNABLE_TO_FIND_HANDLER). See admin console account-header-actions.tsx.';

export const MtaMyOriginNotSet =
  'zimbraMtaMyOrigin is not set in the test environment, so "My Origin" is empty.';

export const CosPreferenceDefaultsDiffer =
  'The default COS in the test environment keeps the LDAP defaults (polling interval 5m, ' +
  'time zone America/Los_Angeles); the test expects "As New Mail Arrives" and UTC.';

export const TrialLicenseRequired =
  'The banner and badge are shown only with a trial license; the test environment has a regular one.';

export const AddonsNotActive =
  'ActiveSync and UserReplica are "NOT ACTIVE" in the test environment license.';

// Features removed from the admin console

export const LegacySubscriptionPageRemoved =
  'The legacy Subscriptions page was removed (new_subscription_feature_flag is no longer read). ' +
  'Deactivate and Renew are now in the "More options" menu, covered by ATC06-01-17.';

export const UpdateDataButtonRemoved =
  'The "Update data" button no longer exists on the Subscriptions page.';

// Admin console bugs

export const BackupServerInheritedValuesIgnored =
  'The server-specific Backup pages read only the server value of each attribute and ignore ' +
  'inheritedValue, so settings left at their default show as off, 0 or empty although the ' +
  'server inherits RealTimeScanner=true, PurgeCustomizations=true, MaxOperationPerAccount=50 ' +
  '(admin console apps/admin-ui-backup/src/views/backup/server-advanced/server-advanced.tsx, ' +
  'configuration/backup-configuration.tsx).';
