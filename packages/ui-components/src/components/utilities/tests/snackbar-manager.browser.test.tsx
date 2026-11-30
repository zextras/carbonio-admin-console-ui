/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { type CreateSnackbarFnArgs } from '@zextras/ui-shared';
import { useContext } from 'react';
import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { SnackbarManager, SnackbarManagerContext } from '../snackbar-manager';

type TriggerProps = {
  args: CreateSnackbarFnArgs;
};

const Trigger = ({ args }: TriggerProps) => {
  const createSnackbar = useContext(SnackbarManagerContext);
  return (
    <button type="button" onClick={() => createSnackbar?.(args)}>
      Show {args.label}
    </button>
  );
};

type IdenticalSnackbarTriggersProps = {
  onCreated: (close: () => void) => void;
};

/** Queues two snackbars with the same severity and label, told apart only by their action label. */
const IdenticalSnackbarTriggers = ({ onCreated }: IdenticalSnackbarTriggersProps) => {
  const createSnackbar = useContext(SnackbarManagerContext);
  return (
    <>
      {['First', 'Second'].map((actionLabel) => (
        <button
          key={actionLabel}
          type="button"
          onClick={() => {
            const close = createSnackbar?.({
              label: 'Saved',
              severity: 'success',
              actionLabel,
              disableAutoHide: true,
            });
            if (close) {
              onCreated(close);
            }
          }}
        >
          Queue {actionLabel}
        </button>
      ))}
    </>
  );
};

type RenderManagerOptions = {
  autoHideDefaultTimeout?: number;
};

async function renderManager(
  triggers: Array<CreateSnackbarFnArgs & { label: string }>,
  { autoHideDefaultTimeout }: RenderManagerOptions = {},
) {
  return render(
    <SnackbarManager autoHideDefaultTimeout={autoHideDefaultTimeout}>
      {triggers.map((args) => (
        <Trigger key={args.label} args={args} />
      ))}
    </SnackbarManager>,
  );
}

/** Waits for `text` inside the Notifications region and returns the aria-live value of its live region. */
async function getLivenessOf(text: string): Promise<string | null> {
  const message = page.getByRole('region', { name: 'Notifications' }).getByText(text);
  await expect.element(message).toBeVisible();
  return message.element().closest('[aria-live]')?.getAttribute('aria-live') ?? null;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

describe('SnackbarManager accessibility', () => {
  describe('live regions', () => {
    it('should keep empty polite and assertive live regions mounted before any snackbar is shown', async () => {
      await renderManager([{ label: 'Saved', severity: 'success', disableAutoHide: true }]);

      const region = page.getByRole('region', { name: 'Notifications' });
      await expect.element(region).toBeInTheDocument();

      const liveRegions = Array.from(region.element().querySelectorAll('[aria-live]'));
      expect(liveRegions.map((el) => el.getAttribute('aria-live'))).toEqual([
        'polite',
        'assertive',
      ]);
      expect(liveRegions.map((el) => el.textContent)).toEqual(['', '']);
    });

    it('should announce a success snackbar in the polite live region', async () => {
      await renderManager([{ label: 'Saved', severity: 'success', disableAutoHide: true }]);

      await page.getByRole('button', { name: 'Show Saved' }).click();

      expect(await getLivenessOf('Saved')).toBe('polite');
    });

    it('should announce an info snackbar in the polite live region', async () => {
      await renderManager([{ label: 'Heads up', severity: 'info', disableAutoHide: true }]);

      await page.getByRole('button', { name: 'Show Heads up' }).click();

      expect(await getLivenessOf('Heads up')).toBe('polite');
    });

    it('should announce an error snackbar in the assertive live region', async () => {
      await renderManager([{ label: 'Save failed', severity: 'error' }]);

      await page.getByRole('button', { name: 'Show Save failed' }).click();

      expect(await getLivenessOf('Save failed')).toBe('assertive');
    });

    it('should announce a warning snackbar in the assertive live region', async () => {
      await renderManager([{ label: 'Quota almost full', severity: 'warning' }]);

      await page.getByRole('button', { name: 'Show Quota almost full' }).click();

      expect(await getLivenessOf('Quota almost full')).toBe('assertive');
    });

    it("should not add status or alert roles that collide with the page's own", async () => {
      await render(
        <SnackbarManager>
          <div role="status">Loading</div>
        </SnackbarManager>,
      );

      await expect.element(page.getByRole('status')).toHaveTextContent('Loading');
      await expect.element(page.getByRole('alert')).not.toBeInTheDocument();
    });

    it('should hide the severity icon from assistive technologies', async () => {
      await renderManager([{ label: 'Saved', severity: 'success', disableAutoHide: true }]);

      await page.getByRole('button', { name: 'Show Saved' }).click();
      await expect.element(page.getByText('Saved')).toBeVisible();

      await expect.element(page.getByRole('img')).not.toBeInTheDocument();
    });
  });

  describe('auto-hide', () => {
    it('should keep an error snackbar visible past the default auto-hide timeout', async () => {
      await renderManager([{ label: 'Save failed', severity: 'error' }], {
        autoHideDefaultTimeout: 50,
      });

      await page.getByRole('button', { name: 'Show Save failed' }).click();
      await expect.element(page.getByText('Save failed')).toBeVisible();
      await wait(300);

      await expect.element(page.getByText('Save failed')).toBeVisible();
    });

    it('should keep a warning snackbar visible past the default auto-hide timeout', async () => {
      await renderManager([{ label: 'Quota almost full', severity: 'warning' }], {
        autoHideDefaultTimeout: 50,
      });

      await page.getByRole('button', { name: 'Show Quota almost full' }).click();
      await expect.element(page.getByText('Quota almost full')).toBeVisible();
      await wait(300);

      await expect.element(page.getByText('Quota almost full')).toBeVisible();
    });

    // Regression guard: already true before CO-3950, must stay true.
    it('should auto-hide an error snackbar when the caller sets an explicit timeout', async () => {
      await renderManager([{ label: 'Save failed', severity: 'error', autoHideTimeout: 50 }]);

      await page.getByRole('button', { name: 'Show Save failed' }).click();
      await expect.element(page.getByText('Save failed')).toBeVisible();

      await expect.element(page.getByText('Save failed')).not.toBeInTheDocument();
    });

    // Regression guard: already true before CO-3950, must stay true.
    it('should auto-hide a success snackbar after the default timeout', async () => {
      await renderManager([{ label: 'Saved', severity: 'success' }], {
        autoHideDefaultTimeout: 50,
      });

      await page.getByRole('button', { name: 'Show Saved' }).click();
      await expect.element(page.getByText('Saved')).toBeVisible();

      await expect.element(page.getByText('Saved')).not.toBeInTheDocument();
    });
  });

  describe('pause on hover and focus', () => {
    it('should not auto-hide while the pointer is over the snackbar, and hide after it leaves', async () => {
      // Longer than the 225ms enter animation: hover waits for the snackbar to stop moving.
      await renderManager([{ label: 'Saved', severity: 'success' }], {
        autoHideDefaultTimeout: 1000,
      });

      await page.getByRole('button', { name: 'Show Saved' }).click();
      await userEvent.hover(page.getByText('Saved'));
      await wait(1500);
      await expect.element(page.getByText('Saved')).toBeVisible();

      await userEvent.unhover(page.getByText('Saved'));

      await expect.element(page.getByText('Saved')).not.toBeInTheDocument();
    });

    it('should not auto-hide while focus is inside the snackbar, and hide after focus leaves', async () => {
      await renderManager([{ label: 'Saved', severity: 'success', actionLabel: 'Undo' }], {
        autoHideDefaultTimeout: 200,
      });

      await page.getByRole('button', { name: 'Show Saved' }).click();
      const action = page.getByRole('button', { name: 'Undo' });
      action.element().focus();
      await wait(500);
      await expect.element(page.getByText('Saved')).toBeVisible();

      page.getByRole('button', { name: 'Show Saved' }).element().focus();

      await expect.element(page.getByText('Saved')).not.toBeInTheDocument();
    });
  });

  describe('snackbar identity', () => {
    it('should restart the auto-hide timer when an identical snackbar replaces the visible one', async () => {
      await renderManager([
        { label: 'Saved', severity: 'success', autoHideTimeout: 1000, replace: true },
      ]);
      const show = page.getByRole('button', { name: 'Show Saved' });

      await show.click();
      await wait(700);
      await show.click();
      await wait(500);

      await expect.element(page.getByText('Saved')).toBeVisible();
    });

    it('should close only its own snackbar when another identical one is queued', async () => {
      const closeFns: Array<() => void> = [];
      await render(
        <SnackbarManager>
          <IdenticalSnackbarTriggers onCreated={(close) => closeFns.push(close)} />
        </SnackbarManager>,
      );
      await page.getByRole('button', { name: 'Queue First' }).click();
      await page.getByRole('button', { name: 'Queue Second' }).click();
      await expect.element(page.getByRole('button', { name: 'First' })).toBeVisible();

      closeFns[0]();

      await expect.element(page.getByRole('button', { name: 'Second' })).toBeVisible();
      await expect.element(page.getByRole('button', { name: 'First' })).not.toBeInTheDocument();
    });
  });
});
