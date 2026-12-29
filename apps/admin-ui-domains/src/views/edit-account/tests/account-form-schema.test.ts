/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { describe, expect, it } from 'vitest';

import { buildAccountFormSchema } from '../account-form-schema';

const TEN_GB = 10_737_418_240;

// What the editor loads for an account with a password.
const SAVED = {
  sn: 'Doe',
  displayName: 'Jane Doe',
  password: '******',
  repeatPassword: '******',
};

type ValidateOptions = {
  saved?: Record<string, unknown>;
  kind?: 'account' | 'resource';
  domainQuotaLimit?: number;
};

/** The invalid fields after `changes` are made to a saved account, as `field: message`. */
function validate(
  changes: Record<string, unknown>,
  { saved = SAVED, kind = 'account', domainQuotaLimit }: ValidateOptions = {},
): Array<string> {
  const result = buildAccountFormSchema({ saved, kind, domainQuotaLimit }).safeParse({
    ...saved,
    ...changes,
  });
  return result.success
    ? []
    : result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
}

describe('buildAccountFormSchema', () => {
  it('accepts an account that has only a surname', () => {
    expect(validate({}, { saved: { sn: 'Doe' } })).toEqual([]);
  });

  describe('surname', () => {
    it.each([
      ['empty', ''],
      ['only spaces', '   '],
      ['missing', undefined],
    ])('is required: %s', (_case, sn) => {
      expect(validate({ sn })).toEqual(['sn: label.surname_required']);
    });

    it('is required even when the stored one is already empty', () => {
      expect(validate({ displayName: 'New' }, { saved: { sn: '' } })).toEqual([
        'sn: label.surname_required',
      ]);
    });

    it('is required when the account does not have the attribute', () => {
      expect(validate({}, { saved: { displayName: 'Jane' } })).toEqual([
        'sn: label.surname_required',
      ]);
    });

    it('is not required for a resource', () => {
      expect(validate({}, { saved: { displayName: 'Room' }, kind: 'resource' })).toEqual([]);
    });
  });

  describe('password', () => {
    it('accepts the masked password of an account that has one', () => {
      expect(validate({ displayName: 'New' })).toEqual([]);
    });

    it('accepts 6 characters', () => {
      expect(validate({ password: 'secret', repeatPassword: 'secret' })).toEqual([]);
    });

    it('rejects 5 characters', () => {
      expect(validate({ password: 'secre', repeatPassword: 'secre' })).toEqual([
        'password: label.password_length_msg',
      ]);
    });

    it('rejects a repeated password that does not match', () => {
      expect(validate({ password: 'secret123', repeatPassword: 'secret124' })).toEqual([
        'repeatPassword: label.password_and_repeat_password_not_match',
      ]);
    });

    it('rejects a new password that was not repeated', () => {
      expect(validate({ password: 'secret123' })).toEqual([
        'repeatPassword: label.password_and_repeat_password_not_match',
      ]);
    });

    it('accepts both fields emptied', () => {
      expect(validate({ password: '', repeatPassword: '' })).toEqual([]);
    });
  });

  describe('recovery email', () => {
    const field = 'zimbraPrefPasswordRecoveryAddress';

    it.each([
      ['a valid address', 'jane@example.com'],
      ['no address', ''],
    ])('accepts %s', (_case, address) => {
      expect(validate({ [field]: address })).toEqual([]);
    });

    it('rejects an incomplete address', () => {
      expect(validate({ [field]: 'jane@' })).toEqual([`${field}: label.enter_valid_email_address`]);
    });

    it('accepts an invalid address that was already stored', () => {
      expect(
        validate({ displayName: 'New' }, { saved: { ...SAVED, [field]: 'jane@localhost' } }),
      ).toEqual([]);
    });
  });

  describe.each(['telephoneNumber', 'homePhone', 'mobile', 'pager', 'facsimileTelephoneNumber'])(
    '%s',
    (field) => {
      it.each([
        ['digits and symbols', '+39 (02) 555-12/34,5.6'],
        ['no number', ''],
      ])('accepts %s', (_case, phone) => {
        expect(validate({ [field]: phone })).toEqual([]);
      });

      it('rejects letters', () => {
        expect(validate({ [field]: '+39 abc' })).toEqual([
          `${field}: domain.accounts.phoneNumber.tooltip`,
        ]);
      });

      it('accepts an invalid number that was already stored', () => {
        expect(
          validate({ displayName: 'New' }, { saved: { ...SAVED, [field]: '555 ext 12' } }),
        ).toEqual([]);
      });
    },
  );

  describe('total quota', () => {
    const limited = (value: number) => ({ totalComputedQuotaLimit: { type: 'limited', value } });

    it('accepts exactly the domain limit', () => {
      expect(validate(limited(TEN_GB), { domainQuotaLimit: TEN_GB })).toEqual([]);
    });

    it('rejects more than the domain limit', () => {
      expect(validate(limited(2 * TEN_GB), { domainQuotaLimit: TEN_GB })).toEqual([
        'totalComputedQuotaLimit: account_details.quota_exceeds_domain_limit',
      ]);
    });

    it('accepts any value when the domain has no limit', () => {
      expect(validate(limited(2 * TEN_GB))).toEqual([]);
    });
  });

  it('reports every invalid field at once', () => {
    expect(validate({ sn: '', mobile: 'abc', password: 'abc' })).toEqual([
      'sn: label.surname_required',
      'password: label.password_length_msg',
      'mobile: domain.accounts.phoneNumber.tooltip',
      'repeatPassword: label.password_and_repeat_password_not_match',
    ]);
  });
});
