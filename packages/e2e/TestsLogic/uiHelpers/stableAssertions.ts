import {expect, type Locator} from '@playwright/test';

const SAMPLE_INTERVAL_MS = 250;

// Asserts that `holds` stays true for `durationMs`, sampling every 250 ms; fails as soon as it turns false.
// For "X does not appear" checks where X is added asynchronously after the page renders (a module registering
// its menu entry, Dark Reader applying the theme) and no element marks the moment it would have appeared:
// a one-shot negative assertion would pass before X had a chance to show up.
export async function expectToStayTrue(
  holds: () => Promise<boolean>,
  message: string,
  durationMs: number,
): Promise<void> {
  const settledAt = Date.now() + durationMs;
  let broken = false;
  await expect
    .poll(
      async () => {
        broken ||= !(await holds());
        if (broken) {
          return 'broken';
        }
        return Date.now() >= settledAt ? 'held' : 'holding';
      },
      {message, intervals: [SAMPLE_INTERVAL_MS], timeout: durationMs * 2},
    )
    .toBe('held');
}

export async function expectToStayHidden(locator: Locator, message: string, durationMs = 2000): Promise<void> {
  await expectToStayTrue(async () => !(await locator.isVisible()), message, durationMs);
}
