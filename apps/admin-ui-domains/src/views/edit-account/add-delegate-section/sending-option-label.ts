/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { TFunction } from 'i18next';

type SendingOptionAddresses = {
  /** The delegate, who sends the mail. */
  granteeEmail: string | undefined;
  /** The account the delegate sends for. */
  targetEmail: string | undefined;
};

/**
 * A sending option with what recipients see: send as shows only the account, send on behalf
 * of shows the delegate and the account. Any other right reads as send on behalf of, the
 * wizard's fallback.
 */
export function sendingOptionLabel(
  t: TFunction,
  option: string | undefined,
  { granteeEmail, targetEmail }: SendingOptionAddresses,
): string {
  return option === 'sendAs'
    ? t('account_details.send_as_description', 'Send as (recipients will see {{targetEmail}} as the sender)', {
        targetEmail,
      })
    : t(
        'account_details.send_on_behalf_description',
        'Send on behalf of (recipients will see {{granteeEmail}} on behalf of {{targetEmail}})',
        { granteeEmail, targetEmail },
      );
}
