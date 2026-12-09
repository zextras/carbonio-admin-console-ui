/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TOTAL_COMPUTED_QUOTA_LIMIT } from '../../../constants';
import { saveAliases } from '../save/save-aliases';
import {
  saveAdministrationRights,
  saveCoreAttributes,
  saveLoginAs,
  saveRemainingAttributes,
} from '../save/save-general';
import { savePassword } from '../save/save-password';
import { saveQuota } from '../save/save-quota';
import {
  getQuotaNotificationForbiddenLabel,
  saveQuotaNotification,
} from '../save/save-quota-notification';
import { saveRename } from '../save/save-rename';
import type { SaveContext, SaveDeps } from '../save/types';

function createDeps(): SaveDeps {
  return {
    setPassword: { mutateAsync: vi.fn().mockResolvedValue({}) },
    renameAccount: { mutateAsync: vi.fn().mockResolvedValue({}) },
    addAlias: { mutateAsync: vi.fn().mockResolvedValue({}) },
    deleteAlias: { mutateAsync: vi.fn().mockResolvedValue({}) },
    setAccountQuota: { mutateAsync: vi.fn().mockResolvedValue({ type: 'success' }) },
    modifyAccountAttributes: { mutateAsync: vi.fn().mockResolvedValue({ ok: true }) },
    removeDistributionListMember: { mutateAsync: vi.fn().mockResolvedValue({ ok: true }) },
    setCoreAttributes: vi.fn().mockResolvedValue({}),
    quotaNotification: {
      isDirty: false,
      save: vi.fn().mockResolvedValue({ content: 'unchanged', interval: 'unchanged' }),
    },
    setLoginAs: { mutateAsync: vi.fn().mockResolvedValue(undefined) },
  } as unknown as SaveDeps;
}

function createContext(overrides: Partial<SaveContext> = {}): SaveContext {
  return {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    t: ((key: string, fallback?: string) => fallback ?? key) as any,
    successSnackbar: vi.fn(),
    errorSnackbar: vi.fn(),
    notifySaveError: vi.fn(),
    flushAccountCache: vi.fn().mockResolvedValue(undefined),
    onSaved: vi.fn(),
    onDomainRenamed: vi.fn(),
    isAdvanced: true,
    focusQuotaNotificationField: vi.fn(),
    ...overrides,
  };
}

describe('savePassword', () => {
  let deps: SaveDeps;
  let ctx: SaveContext;

  beforeEach(() => {
    deps = createDeps();
    ctx = createContext();
  });

  it('skips when no password fields are set', async () => {
    const modifiedKeys = ['displayName'];
    const result = await savePassword(
      { password: '', repeatPassword: '' },
      { zimbraId: 'acc-1' },
      modifiedKeys,
      deps,
      ctx,
    );
    expect(result).toBe('skipped');
    expect(deps.setPassword.mutateAsync).not.toHaveBeenCalled();
    expect(modifiedKeys).toEqual(['displayName']);
  });

  it('skips when the password fields are unchanged', async () => {
    const result = await savePassword(
      { password: 'secret123', repeatPassword: 'secret123' },
      { zimbraId: 'acc-1' },
      ['displayName'],
      deps,
      ctx,
    );
    expect(result).toBe('skipped');
    expect(deps.setPassword.mutateAsync).not.toHaveBeenCalled();
  });

  it('is invalid for a password shorter than 6 characters', async () => {
    const result = await savePassword(
      { password: 'abc', repeatPassword: 'abc' },
      { zimbraId: 'acc-1' },
      ['password'],
      deps,
      ctx,
    );
    expect(result).toBe('invalid');
    expect(ctx.errorSnackbar).toHaveBeenCalledWith('Password should be more than 5 character');
    expect(deps.setPassword.mutateAsync).not.toHaveBeenCalled();
  });

  it('is invalid when password and repeat do not match', async () => {
    const result = await savePassword(
      { password: 'secret123', repeatPassword: 'other1234' },
      { zimbraId: 'acc-1' },
      ['password', 'repeatPassword'],
      deps,
      ctx,
    );
    expect(result).toBe('invalid');
    expect(ctx.errorSnackbar).toHaveBeenCalledWith('Passwords do not match');
    expect(deps.setPassword.mutateAsync).not.toHaveBeenCalled();
  });

  it('sets the password and removes the keys from modifiedKeys', async () => {
    const modifiedKeys = ['password', 'repeatPassword', 'displayName'];
    const result = await savePassword(
      { password: 'secret123', repeatPassword: 'secret123' },
      { zimbraId: 'acc-1' },
      modifiedKeys,
      deps,
      ctx,
    );
    expect(result).toBe('changed');
    expect(deps.setPassword.mutateAsync).toHaveBeenCalledWith({
      id: 'acc-1',
      newPassword: 'secret123',
    });
    expect(modifiedKeys).toEqual(['displayName']);
  });
});

describe('saveRename', () => {
  let deps: SaveDeps;
  let ctx: SaveContext;

  beforeEach(() => {
    deps = createDeps();
    ctx = createContext();
  });

  it('does nothing when uid and domain are unchanged', async () => {
    await saveRename(
      { uid: 'user', domainName: 'example.com' },
      { zimbraId: 'acc-1' },
      ['displayName'],
      deps,
      ctx,
    );
    expect(deps.renameAccount.mutateAsync).not.toHaveBeenCalled();
    expect(ctx.onSaved).not.toHaveBeenCalled();
  });

  it('renames to uid@domain, notifies and drops the uid key', async () => {
    const modifiedKeys = ['uid', 'displayName'];
    await saveRename(
      { uid: 'renamed', domainName: 'example.com' },
      { zimbraId: 'acc-1' },
      modifiedKeys,
      deps,
      ctx,
    );
    expect(deps.renameAccount.mutateAsync).toHaveBeenCalledWith({
      id: 'acc-1',
      newName: 'renamed@example.com',
    });
    expect(ctx.successSnackbar).not.toHaveBeenCalled();
    expect(ctx.onSaved).toHaveBeenCalledTimes(1);
    expect(ctx.onDomainRenamed).not.toHaveBeenCalled();
    expect(modifiedKeys).toEqual(['displayName']);
  });

  it('calls onDomainRenamed when the domain changed', async () => {
    await saveRename(
      { uid: 'user', domainName: 'new.com' },
      { zimbraId: 'acc-1' },
      ['domainName'],
      deps,
      ctx,
    );
    expect(ctx.onDomainRenamed).toHaveBeenCalledTimes(1);
  });

  it('still calls onSaved when the rename fails', async () => {
    deps.renameAccount.mutateAsync = vi.fn().mockRejectedValue(new Error('rename failed'));
    await expect(
      saveRename(
        { uid: 'renamed', domainName: 'example.com' },
        { zimbraId: 'acc-1' },
        ['uid'],
        deps,
        ctx,
      ),
    ).rejects.toThrow('rename failed');
    expect(ctx.notifySaveError).toHaveBeenCalledWith(new Error('rename failed'));
    expect(ctx.onSaved).toHaveBeenCalledTimes(1);
  });
});

describe('saveAliases', () => {
  let deps: SaveDeps;
  let ctx: SaveContext;

  beforeEach(() => {
    deps = createDeps();
    ctx = createContext();
  });

  it('does nothing when mail is unchanged', () => {
    const modifiedKeys = ['displayName'];
    saveAliases(
      { mail: 'a@x.com' },
      { zimbraId: 'acc-1', mail: 'a@x.com' },
      modifiedKeys,
      deps,
      ctx,
    );
    expect(deps.addAlias.mutateAsync).not.toHaveBeenCalled();
    expect(deps.deleteAlias.mutateAsync).not.toHaveBeenCalled();
    expect(modifiedKeys).toEqual(['displayName']);
  });

  it('adds new aliases and removes dropped ones', async () => {
    const modifiedKeys = ['mail'];
    saveAliases(
      { mail: 'keep@x.com,new@x.com' },
      { zimbraId: 'acc-1', mail: 'keep@x.com,old@x.com' },
      modifiedKeys,
      deps,
      ctx,
    );
    await vi.waitFor(() => {
      expect(deps.deleteAlias.mutateAsync).toHaveBeenCalledWith({
        id: 'acc-1',
        alias: 'old@x.com',
      });
      expect(deps.addAlias.mutateAsync).toHaveBeenCalledWith({ id: 'acc-1', alias: 'new@x.com' });
    });
    expect(modifiedKeys).toEqual([]);
  });

  it('reports alias failures through notifySaveError', async () => {
    deps.deleteAlias.mutateAsync = vi.fn().mockRejectedValue(new Error('boom'));
    saveAliases(
      { mail: 'keep@x.com' },
      { zimbraId: 'acc-1', mail: 'keep@x.com,old@x.com' },
      ['mail'],
      deps,
      ctx,
    );
    await vi.waitFor(() => {
      expect(ctx.notifySaveError).toHaveBeenCalledWith(new Error('boom'));
    });
  });
});

describe('saveQuota', () => {
  let deps: SaveDeps;
  let ctx: SaveContext;

  beforeEach(() => {
    deps = createDeps();
    ctx = createContext();
  });

  it('sets a limited quota and drops the quota key', async () => {
    const modifiedKeys = [TOTAL_COMPUTED_QUOTA_LIMIT];
    await saveQuota(
      { zimbraId: 'acc-1', totalComputedQuotaLimit: { type: 'limited', value: 1024 } },
      modifiedKeys,
      deps,
      ctx,
    );
    expect(deps.setAccountQuota.mutateAsync).toHaveBeenCalledWith({
      accountId: 'acc-1',
      limit: { type: 'limited', value: 1024 },
    });
    expect(modifiedKeys).toEqual([]);
    expect(ctx.successSnackbar).not.toHaveBeenCalled();
  });

  it('passes an unlimited value so the hook unsets the quota', async () => {
    await saveQuota(
      { zimbraId: 'acc-1', totalComputedQuotaLimit: { type: 'unlimited' } },
      [TOTAL_COMPUTED_QUOTA_LIMIT],
      deps,
      ctx,
    );
    expect(deps.setAccountQuota.mutateAsync).toHaveBeenCalledWith({
      accountId: 'acc-1',
      limit: { type: 'unlimited' },
    });
  });

  it('is a no-op on non-advanced builds', async () => {
    const ctxBasic = createContext({ isAdvanced: false });
    await saveQuota(
      { zimbraId: 'acc-1', totalComputedQuotaLimit: { type: 'limited', value: 1024 } },
      [TOTAL_COMPUTED_QUOTA_LIMIT],
      deps,
      ctxBasic,
    );
    expect(deps.setAccountQuota.mutateAsync).not.toHaveBeenCalled();
  });

  it('shows the service error message when the quota save fails', async () => {
    deps.setAccountQuota.mutateAsync = vi.fn().mockRejectedValue(new Error('quota failed'));
    await expect(
      saveQuota(
        { zimbraId: 'acc-1', totalComputedQuotaLimit: { type: 'limited', value: 1024 } },
        [TOTAL_COMPUTED_QUOTA_LIMIT],
        deps,
        ctx,
      ),
    ).rejects.toThrow('quota failed');
    expect(ctx.errorSnackbar).toHaveBeenCalledWith('quota failed');
  });
});

describe('saveAdministrationRights', () => {
  it('removes one list membership per revoked right', async () => {
    const deps = createDeps();
    const ctx = createContext();
    saveAdministrationRights(
      {
        name: 'user@example.com',
        deleteAdministrationRights: [{ id: 'dl-1' }, { id: 'dl-2' }],
      },
      ['zimbraIsAdminAccount'],
      deps,
      ctx,
    );
    await vi.waitFor(() => {
      expect(deps.removeDistributionListMember.mutateAsync).toHaveBeenCalledWith({
        listId: 'dl-1',
        member: 'user@example.com',
      });
      expect(deps.removeDistributionListMember.mutateAsync).toHaveBeenCalledWith({
        listId: 'dl-2',
        member: 'user@example.com',
      });
    });
    expect(ctx.successSnackbar).not.toHaveBeenCalled();
  });

  it('does nothing when the admin flag was not modified', () => {
    const deps = createDeps();
    saveAdministrationRights(
      { name: 'user@example.com', deleteAdministrationRights: [{ id: 'dl-1' }] },
      ['displayName'],
      deps,
      createContext(),
    );
    expect(deps.removeDistributionListMember.mutateAsync).not.toHaveBeenCalled();
  });

  it('reports a failed removal through notifySaveError', async () => {
    const deps = createDeps();
    const ctx = createContext();
    deps.removeDistributionListMember.mutateAsync = vi
      .fn()
      .mockRejectedValue(new Error('remove failed'));

    saveAdministrationRights(
      { name: 'user@example.com', deleteAdministrationRights: [{ id: 'dl-1' }] },
      ['zimbraIsAdminAccount'],
      deps,
      ctx,
    );

    await vi.waitFor(() => {
      expect(ctx.notifySaveError).toHaveBeenCalledWith(new Error('remove failed'));
    });
  });
});

describe('saveLoginAs', () => {
  it('applies the staged value and removes it from account attributes', async () => {
    const deps = createDeps();
    const modifiedKeys = ['loginAs', 'displayName'];

    await saveLoginAs({ loginAs: true }, modifiedKeys, deps, createContext());

    expect(deps.setLoginAs.mutateAsync).toHaveBeenCalledWith(true);
    expect(modifiedKeys).toEqual(['displayName']);
  });

  it('removes the grant when the staged value is false', async () => {
    const deps = createDeps();

    await saveLoginAs({ loginAs: false }, ['loginAs'], deps, createContext());

    expect(deps.setLoginAs.mutateAsync).toHaveBeenCalledWith(false);
  });

  it('does not apply the value outside Advanced mode', async () => {
    const deps = createDeps();
    const modifiedKeys = ['loginAs'];

    await saveLoginAs({ loginAs: true }, modifiedKeys, deps, createContext({ isAdvanced: false }));

    expect(deps.setLoginAs.mutateAsync).not.toHaveBeenCalled();
    expect(modifiedKeys).toEqual([]);
  });

  it('notifies and rethrows when setLoginAs fails', async () => {
    const deps = createDeps();
    const ctx = createContext();
    deps.setLoginAs.mutateAsync = vi.fn().mockRejectedValue(new Error('login-as failed'));

    await expect(
      saveLoginAs({ loginAs: true }, ['loginAs'], deps, ctx),
    ).rejects.toThrow('login-as failed');
    expect(ctx.notifySaveError).toHaveBeenCalledWith(new Error('login-as failed'));
  });
});

describe('saveCoreAttributes', () => {
  it('builds the core-attributes body only for modified flags', async () => {
    const deps = createDeps();
    const ctx = createContext();
    const modifiedKeys = ['backupSelfUndeleteAllowed', 'displayName'];
    await saveCoreAttributes(
      { zimbraId: 'acc-1', backupSelfUndeleteAllowed: true },
      modifiedKeys,
      deps,
      ctx,
    );
    expect(deps.setCoreAttributes).toHaveBeenCalledWith({
      backupSelfUndeleteAllowed: {
        value: true,
        objectName: 'acc-1',
        configType: 'account',
      },
    });
    expect(ctx.successSnackbar).not.toHaveBeenCalled();
    expect(modifiedKeys).toEqual(['displayName']);
  });

  it('skips when no core attribute changed', async () => {
    const deps = createDeps();
    await saveCoreAttributes({ zimbraId: 'acc-1' }, ['displayName'], deps, createContext());
    expect(deps.setCoreAttributes).not.toHaveBeenCalled();
  });

  it('includes abqMode in the body when it was modified', async () => {
    const deps = createDeps();
    const ctx = createContext();
    const modifiedKeys = ['abqMode', 'displayName'];
    await saveCoreAttributes({ zimbraId: 'acc-1', abqMode: 'strict' }, modifiedKeys, deps, ctx);
    expect(deps.setCoreAttributes).toHaveBeenCalledWith({
      abqMode: { value: 'strict', objectName: 'acc-1', configType: 'account' },
    });
    expect(modifiedKeys).toEqual(['displayName']);
  });

  it('includes backupEnabled in the body when it was modified', async () => {
    const deps = createDeps();
    const ctx = createContext();
    const modifiedKeys = ['backupEnabled', 'displayName'];
    await saveCoreAttributes(
      { zimbraId: 'acc-1', backupEnabled: true },
      modifiedKeys,
      deps,
      ctx,
    );
    expect(deps.setCoreAttributes).toHaveBeenCalledWith({
      backupEnabled: { value: true, objectName: 'acc-1', configType: 'account' },
    });
    expect(modifiedKeys).toEqual(['displayName']);
  });

  it('notifies and rethrows when setCoreAttributes fails', async () => {
    const deps = createDeps();
    const ctx = createContext();
    deps.setCoreAttributes = vi.fn().mockRejectedValue(new Error('core failed'));
    await expect(
      saveCoreAttributes(
        { zimbraId: 'acc-1', backupSelfUndeleteAllowed: true },
        ['backupSelfUndeleteAllowed'],
        deps,
        ctx,
      ),
    ).rejects.toThrow('core failed');
    expect(ctx.notifySaveError).toHaveBeenCalledWith(new Error('core failed'));
  });
});

describe('saveRemainingAttributes', () => {
  let deps: SaveDeps;
  let ctx: SaveContext;
  let finalize: () => void;

  beforeEach(() => {
    deps = createDeps();
    ctx = createContext();
    finalize = vi.fn();
  });

  it('sends the remaining keys through ModifyAccount and finalizes', async () => {
    const modifiedKeys = ['displayName'];
    const result = await saveRemainingAttributes(
      { displayName: 'New Name' },
      { zimbraId: 'acc-1' },
      modifiedKeys,
      false,
      deps,
      ctx,
      finalize,
    );
    expect(deps.modifyAccountAttributes.mutateAsync).toHaveBeenCalledWith({
      id: 'acc-1',
      modifiedData: { displayName: 'New Name' },
    });
    expect(result).toBe('success');
    expect(ctx.successSnackbar).not.toHaveBeenCalled();
    expect(finalize).toHaveBeenCalledTimes(1);
  });

  it('clears the COS id when switching back to the default COS', async () => {
    const modifiedKeys = ['zimbraCOSId'];
    const result = await saveRemainingAttributes(
      { defaultCOS: true, zimbraCOSId: 'cos-1' },
      { zimbraId: 'acc-1' },
      modifiedKeys,
      false,
      deps,
      ctx,
      finalize,
    );
    expect(deps.modifyAccountAttributes.mutateAsync).toHaveBeenCalledWith({
      id: 'acc-1',
      modifiedData: { zimbraCOSId: '' },
    });
    expect(result).toBe('success');
  });

  it('masks the password field on a password-only save', async () => {
    const values: Record<string, any> = {};
    const result = await saveRemainingAttributes(
      values,
      { zimbraId: 'acc-1' },
      [],
      true,
      deps,
      ctx,
      finalize,
    );
    expect(deps.modifyAccountAttributes.mutateAsync).not.toHaveBeenCalled();
    expect(result).toBe('password-success');
    expect(ctx.successSnackbar).toHaveBeenCalledWith('User password set successfully');
    expect(values.userPassword).toBe('VALUE-BLOCKED');
    expect(values.zimbraPasswordMustChange).toBe('FALSE');
    expect(finalize).toHaveBeenCalledTimes(1);
  });

  it('does not finalize when ModifyAccount fails', async () => {
    deps.modifyAccountAttributes.mutateAsync = vi.fn().mockRejectedValue(new Error('nope'));
    const result = await saveRemainingAttributes(
      { displayName: 'New Name' },
      { zimbraId: 'acc-1' },
      ['displayName'],
      false,
      deps,
      ctx,
      finalize,
    );
    expect(result).toBe('failed');
    expect(ctx.notifySaveError).toHaveBeenCalledWith(new Error('nope'));
    expect(finalize).not.toHaveBeenCalled();
    expect(ctx.successSnackbar).not.toHaveBeenCalled();
  });

  it('treats a null ModifyAccount response as failure', async () => {
    deps.modifyAccountAttributes.mutateAsync = vi.fn().mockResolvedValue(null);
    const result = await saveRemainingAttributes(
      { displayName: 'New Name' },
      { zimbraId: 'acc-1' },
      ['displayName'],
      false,
      deps,
      ctx,
      finalize,
    );
    expect(result).toBe('failed');
    expect(ctx.notifySaveError).toHaveBeenCalled();
    expect(finalize).not.toHaveBeenCalled();
  });
});

describe('saveQuotaNotification', () => {
  let deps: SaveDeps;
  let ctx: SaveContext;

  function mockSave(result: Awaited<ReturnType<SaveDeps['quotaNotification']['save']>>): void {
    vi.mocked(deps.quotaNotification.save).mockResolvedValue(result);
  }

  beforeEach(() => {
    deps = createDeps();
    ctx = createContext();
  });

  it('does not call anything when the notification settings are not dirty', async () => {
    await saveQuotaNotification(deps, ctx);

    expect(deps.quotaNotification.save).not.toHaveBeenCalled();
    expect(ctx.errorSnackbar).not.toHaveBeenCalled();
  });

  it('saves the notification settings when dirty', async () => {
    Object.assign(deps.quotaNotification, { isDirty: true });
    mockSave({ content: 'saved', interval: 'unchanged' });

    await expect(saveQuotaNotification(deps, ctx)).resolves.toBe('saved');

    expect(deps.quotaNotification.save).toHaveBeenCalledTimes(1);
    expect(ctx.errorSnackbar).not.toHaveBeenCalled();
  });

  it.each([
    [
      { content: 'failed', interval: 'saved' },
      'The quota notification message could not be saved. Please try again.',
    ],
    [
      { content: 'saved', interval: 'failed' },
      'The quota notification frequency could not be saved. Please try again.',
    ],
    [
      { content: 'failed', interval: 'failed' },
      'The quota notification message and frequency could not be saved. Please try again.',
    ],
  ] as const)('reports %j and stops the save', async (result, label) => {
    Object.assign(deps.quotaNotification, { isDirty: true });
    mockSave(result);

    await expect(saveQuotaNotification(deps, ctx)).rejects.toThrow();

    expect(ctx.errorSnackbar).toHaveBeenCalledWith(label);
  });

  it('reports forbidden without a snackbar and without stopping the save', async () => {
    Object.assign(deps.quotaNotification, { isDirty: true });
    mockSave({ content: 'failed', interval: 'failed', forbidden: true });

    await expect(saveQuotaNotification(deps, ctx)).resolves.toBe('forbidden');

    expect(ctx.errorSnackbar).not.toHaveBeenCalled();
    expect(ctx.focusQuotaNotificationField).not.toHaveBeenCalled();
  });

  it('asks to focus the field rejected by the backend', async () => {
    Object.assign(deps.quotaNotification, { isDirty: true });
    mockSave({ content: 'failed', interval: 'unchanged', focusField: 'body' });

    await expect(saveQuotaNotification(deps, ctx)).rejects.toThrow();

    expect(ctx.focusQuotaNotificationField).toHaveBeenCalledWith('body');
  });
});

describe('getQuotaNotificationForbiddenLabel', () => {
  const t = ((key: string, fallback?: string) => fallback ?? key) as never;

  it('says only that the admin has no permission when nothing else changed', () => {
    expect(getQuotaNotificationForbiddenLabel(t, false)).toBe(
      'You do not have permission to change the quota notification settings.',
    );
  });

  it('says that the other changes were saved', () => {
    expect(getQuotaNotificationForbiddenLabel(t, true)).toBe(
      'The other changes have been saved. You do not have permission to change the quota notification settings.',
    );
  });
});
