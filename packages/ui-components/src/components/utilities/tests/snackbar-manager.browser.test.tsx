/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { type CreateSnackbarFnArgs } from '@zextras/ui-shared';
import { useContext } from 'react';
import { describe, expect, it, vi } from 'vitest';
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

type CloseCapturingTriggersProps = {
  onCreated: (close: () => void) => void;
};

/** Creates "First" then "Second" (persistent errors), handing back each close function. */
const CloseCapturingTriggers = ({ onCreated }: CloseCapturingTriggersProps) => {
  const createSnackbar = useContext(SnackbarManagerContext);
  return (
    <>
      {['First', 'Second'].map((label) => (
        <button
          key={label}
          type="button"
          onClick={() => {
            const close = createSnackbar?.({ label, severity: 'error' });
            if (close) {
              onCreated(close);
            }
          }}
        >
          Show {label}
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
      await renderManager([{ label: 'Saved', severity: 'success' }]);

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
      await renderManager([{ label: 'Saved', severity: 'success' }]);

      await page.getByRole('button', { name: 'Show Saved' }).click();

      expect(await getLivenessOf('Saved')).toBe('polite');
    });

    it('should announce an info snackbar in the polite live region', async () => {
      await renderManager([{ label: 'Heads up', severity: 'info' }]);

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
      await renderManager([{ label: 'Saved', severity: 'success' }]);

      await page.getByRole('button', { name: 'Show Saved' }).click();
      await expect.element(page.getByText('Saved')).toBeVisible();

      // Checked once, not polled: a polled `not` would pass as soon as the snackbar auto-hides.
      expect(page.getByRole('img').elements()).toHaveLength(0);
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
      await renderManager(
        [
          {
            label: 'Saved',
            severity: 'success',
            action: { label: 'Undo', onClick: () => undefined },
          },
        ],
        {
          autoHideDefaultTimeout: 200,
        },
      );

      await page.getByRole('button', { name: 'Show Saved' }).click();
      const action = page.getByRole('button', { name: 'Undo' });
      action.element().focus();
      await wait(500);
      await expect.element(page.getByText('Saved')).toBeVisible();

      page.getByRole('button', { name: 'Show Saved' }).element().focus();

      await expect.element(page.getByText('Saved')).not.toBeInTheDocument();
    });
  });

  describe('buttons', () => {
    it('should show no button on a success snackbar', async () => {
      await renderManager([{ label: 'Saved', severity: 'success' }]);

      await page.getByRole('button', { name: 'Show Saved' }).click();
      const region = page.getByRole('region', { name: 'Notifications' });
      await expect.element(region.getByText('Saved')).toBeVisible();

      // Checked once, not polled: a polled `not` would pass as soon as the snackbar auto-hides.
      expect(region.getByRole('button').elements()).toHaveLength(0);
    });

    it('should dismiss an error snackbar with its Close button', async () => {
      await renderManager([{ label: 'Save failed', severity: 'error' }]);

      await page.getByRole('button', { name: 'Show Save failed' }).click();
      await page.getByRole('button', { name: 'Close' }).click();

      await expect.element(page.getByText('Save failed')).not.toBeInTheDocument();
    });

    it('should run the action and close the snackbar when its action button is clicked', async () => {
      const onClick = vi.fn();
      await renderManager([
        {
          label: 'Volume not created',
          severity: 'error',
          action: { label: 'Details', onClick },
        },
      ]);

      await page.getByRole('button', { name: 'Show Volume not created' }).click();
      await page.getByRole('button', { name: 'Details' }).click();

      expect(onClick).toHaveBeenCalledTimes(1);
      await expect.element(page.getByText('Volume not created')).not.toBeInTheDocument();
    });

    it('should dismiss an error snackbar with an action through Close, without running the action', async () => {
      const onClick = vi.fn();
      await renderManager([
        {
          label: 'Volume not created',
          severity: 'error',
          action: { label: 'Details', onClick },
        },
      ]);

      await page.getByRole('button', { name: 'Show Volume not created' }).click();
      await expect.element(page.getByRole('button', { name: 'Details' })).toBeVisible();
      await page.getByRole('button', { name: 'Close' }).click();

      await expect.element(page.getByText('Volume not created')).not.toBeInTheDocument();
      expect(onClick).not.toHaveBeenCalled();
    });

    it('should show only the action button on a success snackbar with an action', async () => {
      await renderManager(
        [
          {
            label: 'Saved',
            severity: 'success',
            action: { label: 'Undo', onClick: () => undefined },
          },
        ],
        { autoHideDefaultTimeout: 10_000 },
      );

      await page.getByRole('button', { name: 'Show Saved' }).click();
      const region = page.getByRole('region', { name: 'Notifications' });
      await expect.element(region.getByRole('button', { name: 'Undo' })).toBeVisible();

      expect(region.getByRole('button').elements()).toHaveLength(1);
    });
  });

  describe('replacing', () => {
    it('should replace the visible snackbar immediately with a new one', async () => {
      await renderManager([
        { label: 'First', severity: 'error' },
        { label: 'Second', severity: 'error' },
      ]);

      await page.getByRole('button', { name: 'Show First' }).click();
      await page.getByRole('button', { name: 'Show Second' }).click();

      await expect.element(page.getByText('Second')).toBeVisible();
      await expect.element(page.getByText('First')).not.toBeInTheDocument();
    });

    it('should restart the auto-hide timer when an identical snackbar replaces the visible one', async () => {
      await renderManager([{ label: 'Saved', severity: 'success' }], {
        autoHideDefaultTimeout: 1000,
      });
      const show = page.getByRole('button', { name: 'Show Saved' });

      await show.click();
      await wait(700);
      await show.click();
      await wait(500);

      await expect.element(page.getByText('Saved')).toBeVisible();
    });

    it('should keep the new snackbar when the replaced one is closed through its close function', async () => {
      const closeFns: Array<() => void> = [];
      await render(
        <SnackbarManager>
          <CloseCapturingTriggers onCreated={(close) => closeFns.push(close)} />
        </SnackbarManager>,
      );
      await page.getByRole('button', { name: 'Show First' }).click();
      await page.getByRole('button', { name: 'Show Second' }).click();
      await expect.element(page.getByText('First')).not.toBeInTheDocument();

      closeFns[0]();
      await wait(100);

      await expect.element(page.getByText('Second')).toBeVisible();
    });
  });
});
