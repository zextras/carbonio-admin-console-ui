// Waits longer than the 20 s expect timeout (playwright.config.ts), each with its reason.

// The first load of the end-user app after a login downloads and boots every module, the slowest page load of
// the suite: a few seconds on their own, but in a full run every worker loads it at the same time.
export const EndUserAppLoadTimeout = 60_000;
