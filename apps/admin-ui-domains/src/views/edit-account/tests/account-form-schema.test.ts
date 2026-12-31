/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { describe, expect, it } from 'vitest';

import { buildAccountFormSchema, getFirstInvalidField } from '../account-form-schema';

const TEN_GB = 10_737_418_240;

const SAVED = {
  sn: 'Doe',
  displayName: 'Jane Doe',
  userPassword: 'VALUE-BLOCKED',
  password: '******',
  repeatPassword: '******',
  zimbraPasswordMinLength: '8',
};

type ValidateOptions = {
  saved?: Record<string, unknown>;
  kind?: 'account' | 'resource';
  domainQuotaLimit?: number;
  canDeletePassword?: boolean;
};

function validate(
  changes: Record<string, unknown>,
  { saved = SAVED, kind = 'account', domainQuotaLimit, canDeletePassword }: ValidateOptions = {},
): Array<string> {
  const result = buildAccountFormSchema({
    saved,
    kind,
    domainQuotaLimit,
    canDeletePassword,
  }).safeParse({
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

    describe('minimum length', () => {
      const TOO_SHORT = ['password: account_details.password_too_short'];
      const validatePassword = (password: string, zimbraPasswordMinLength?: string) =>
        validate(
          { password, repeatPassword: password },
          { saved: { ...SAVED, zimbraPasswordMinLength } },
        );

      it.each([
        { min: '8', password: '1234567', errors: TOO_SHORT },
        { min: '8', password: '12345678', errors: [] },
        { min: '4', password: '123', errors: TOO_SHORT },
        { min: '4', password: '1234', errors: [] },
      ])('with a minimum of $min, checks $password', ({ min, password, errors }) => {
        expect(validatePassword(password, min)).toEqual(errors);
      });

      it.each([
        ['missing', undefined],
        ['empty', ''],
        ['0', '0'],
      ])('accepts any length when the minimum is %s', (_case, min) => {
        expect(validatePassword('a', min)).toEqual([]);
      });

      it('accepts the masked password when it is shorter than the minimum', () => {
        expect(
          validate({ displayName: 'New' }, { saved: { ...SAVED, zimbraPasswordMinLength: '10' } }),
        ).toEqual([]);
      });

      it('uses the saved minimum, not the one being edited', () => {
        expect(
          validate({ password: '12345', repeatPassword: '12345', zimbraPasswordMinLength: '4' }),
        ).toEqual(TOO_SHORT);
      });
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

    it('rejects both fields emptied', () => {
      expect(validate({ password: '', repeatPassword: '' })).toEqual([
        'password: account_details.password_empty',
      ]);
    });

    it('points to the delete button when the admin can delete the password', () => {
      expect(validate({ password: '', repeatPassword: '' }, { canDeletePassword: true })).toEqual([
        'password: account_details.password_empty_use_delete',
      ]);
    });

    it('asks to repeat the password when only the first field is emptied', () => {
      expect(validate({ password: '' })).toEqual([
        'repeatPassword: label.password_and_repeat_password_not_match',
      ]);
    });

    it('accepts both fields empty when the account has no password', () => {
      const saved = { sn: 'Doe', password: '', repeatPassword: '' };

      expect(validate({ displayName: 'New' }, { saved })).toEqual([]);
    });

    it('accepts both fields empty after the password was deleted', () => {
      expect(validate({ userPassword: '', password: '', repeatPassword: '' })).toEqual([]);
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

    describe('when the stored quota is already over the domain limit', () => {
      const overLimit = {
        saved: { ...SAVED, ...limited(2 * TEN_GB) },
        domainQuotaLimit: TEN_GB,
      };

      it('accepts other changes', () => {
        expect(validate({ displayName: 'New name' }, overLimit)).toEqual([]);
      });

      it('accepts the stored quota typed again', () => {
        expect(validate(limited(2 * TEN_GB), overLimit)).toEqual([]);
      });

      it('rejects another value over the limit', () => {
        expect(validate(limited(3 * TEN_GB), overLimit)).toEqual([
          'totalComputedQuotaLimit: account_details.quota_exceeds_domain_limit',
        ]);
      });
    });
  });

  describe('quota notification', () => {
    const INHERITED = { option: 'inherit', subject: '', body: '', interval: 'inherit' };
    const CUSTOM = { option: 'custom', subject: 'Almost full', body: 'Hi', interval: 7 };

    function validateNotification(
      quotaNotification: Record<string, unknown>,
      savedNotification: Record<string, unknown> = INHERITED,
    ): Record<string, unknown> {
      const saved = { ...SAVED, quotaNotification: savedNotification };
      const result = buildAccountFormSchema({ saved, kind: 'account' }).safeParse({
        ...saved,
        quotaNotification,
      });
      return Object.fromEntries(
        (result.error?.issues ?? []).map((issue) => [
          issue.path.join('.'),
          issue.code === 'custom' ? issue.params : issue.code,
        ]),
      );
    }

    it('accepts an inherited message', () => {
      expect(validateNotification({ ...INHERITED, interval: 30 })).toEqual({});
    });

    it('accepts a complete custom message', () => {
      expect(validateNotification(CUSTOM)).toEqual({});
    });

    it('requires both the subject and the text of a custom message', () => {
      expect(validateNotification({ ...CUSTOM, subject: ' ', body: '' })).toEqual({
        'quotaNotification.subject': { code: 'REQUIRED' },
        'quotaNotification.body': { code: 'REQUIRED' },
      });
    });

    it('rejects an unknown placeholder and says which one', () => {
      expect(validateNotification({ ...CUSTOM, body: 'Hi {{firstName}}' })).toEqual({
        'quotaNotification.body': { code: 'UNKNOWN_PLACEHOLDER', detail: '{{firstName}}' },
      });
    });

    it('accepts an invalid message that was already stored', () => {
      const stored = { ...CUSTOM, body: 'Hi {{firstName}}' };
      expect(validateNotification({ ...stored, interval: 30 }, stored)).toEqual({});
    });
  });

  it('reports every invalid field at once', () => {
    expect(validate({ sn: '', mobile: 'abc', password: 'abc' })).toEqual([
      'sn: label.surname_required',
      'password: account_details.password_too_short',
      'mobile: domain.accounts.phoneNumber.tooltip',
      'repeatPassword: label.password_and_repeat_password_not_match',
    ]);
  });
});

describe('getFirstInvalidField', () => {
  const buildErrors = (fields: Array<string>) =>
    Object.fromEntries(fields.map((field) => [field, [{ message: 'invalid' }]]));

  it('follows the order of the fields on screen', () => {
    const fieldsOnScreen = [
      'sn',
      'totalComputedQuotaLimit',
      'quotaNotification.subject',
      'quotaNotification.body',
      'password',
      'repeatPassword',
      'telephoneNumber',
      'homePhone',
      'mobile',
      'pager',
      'facsimileTelephoneNumber',
      'zimbraPrefPasswordRecoveryAddress',
    ];

    expect(
      fieldsOnScreen.map((_field, index) =>
        getFirstInvalidField(buildErrors(fieldsOnScreen.slice(index).toReversed())),
      ),
    ).toEqual(fieldsOnScreen);
  });

  it('prefers a field with a known position', () => {
    expect(getFirstInvalidField(buildErrors(['unknown', 'mobile']))).toBe('mobile');
  });

  it('returns the first error when no field has a known position', () => {
    expect(getFirstInvalidField(buildErrors(['unknown', 'other']))).toBe('unknown');
  });

  it.each([
    ['missing', undefined],
    ['empty', {}],
  ])('returns nothing when the errors are %s', (_case, errors) => {
    expect(getFirstInvalidField(errors)).toBeUndefined();
  });
});
