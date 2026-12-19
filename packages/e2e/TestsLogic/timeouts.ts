// Waits longer than the 20 s expect timeout (playwright.config.ts), each with its reason.

// The first load of the end-user app after a login downloads and boots every module, the slowest page load of
// the suite: a few seconds on their own, but in a full run every worker loads it at the same time.
export const EndUserAppLoadTimeout = 60_000;

// A sent mail reaches the recipient's mailbox through the MTA, whose antivirus and antispam checks take a few
// seconds per mail, more when several tests send mail at once.
export const MailDeliveryTimeout = 60_000;

// The backup module's service starts in the background after the setup's doStartService request, and reports
// itself running only once it has opened its storage.
export const BackupServiceStartTimeout = 30_000;
