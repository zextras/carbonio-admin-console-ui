/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { setupBrowserTest } from 'admin-ui-test-utils';
import i18next, { type i18n } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { EditAccountQuotaRevertIcon } from '../edit-account-quota-revert-icon';

/** The text the server ships in every language: it has no placeholder for the value. */
async function createDeployedI18n(): Promise<i18n> {
  const instance = i18next.createInstance();
  await instance.init({
    lng: 'en',
    resources: {
      en: { translation: { account_details: { inherited_value_was: 'The inherited value was' } } },
    },
  });
  return instance;
}

describe('EditAccountQuotaRevertIcon', () => {
  it('shows the inherited value with the translation the server ships', async () => {
    await setupBrowserTest(
      <I18nextProvider i18n={await createDeployedI18n()}>
        <EditAccountQuotaRevertIcon inheritedValue={3} onClick={vi.fn()} />
      </I18nextProvider>,
    );

    await userEvent.hover(page.getByRole('button'));

    await expect.element(page.getByText('The inherited value was: 3')).toBeVisible();
  });
});
