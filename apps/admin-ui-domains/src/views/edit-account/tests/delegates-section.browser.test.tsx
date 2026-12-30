/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { getA11yViolations, getQueryClient, setupBrowserTest } from 'admin-ui-test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';

const mockBatchService = vi.hoisted(() => vi.fn());
const mockAccountListDirectory = vi.hoisted(() => vi.fn());

vi.mock('@zextras/ui-shared', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@zextras/ui-shared')>()),
  batchService: mockBatchService,
  // The delegate picker debounces search by 700ms; these tests do not cover
  // debouncing, so resolve the value immediately to skip the timer wait.
  useDebouncedValue: <T,>(value: T): T => value,
}));
vi.mock('../../../services/account-list-directory-service', () => ({
  accountListDirectory: mockAccountListDirectory,
}));

import { EditAccountDelegatesSection } from '../delegates-section/delegates-section';
import { AccountFormTestProvider } from './account-form-test-provider';

const IDENTITIES = [
  {
    grantee: [{ id: 'g-1', name: 'sender@example.com', type: 'usr' }],
    right: [{ _content: 'sendAs' }],
  },
  {
    grantee: [{ id: 'g-2', name: 'writer@example.com', type: 'usr' }],
    folder: [{ id: 'f-1', zid: 'z-1', perm: 'rwidxa' }],
  },
  {
    grantee: [{ id: 'g-3', name: 'reader@example.com', type: 'grp' }],
    folder: [{ id: 'f-2', zid: 'z-2', perm: 'r' }],
  },
];

function setupTest(contextOverrides: Record<string, unknown> = {}): void {
  const queryClient = getQueryClient();
  queryClient.setQueryData(['advanced-supported'], { supported: true });

  setupBrowserTest(
    <AccountFormTestProvider
      values={{
        zimbraId: 'self-id',
        name: 'jane@example.com',
        zimbraMailDeliveryAddress: 'jane@example.com',
      }}
      contextOverrides={{
        identitiesList: IDENTITIES,
        refetchGrants: vi.fn(),
        ...contextOverrides,
      }}
    >
      <EditAccountDelegatesSection />
    </AccountFormTestProvider>,
    { queryClient },
  );
}

describe('EditAccountDelegatesSection (browser)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockBatchService.mockResolvedValue({});
  });

  it('renders the simplified view by default with rights tables and send settings', async () => {
    setupTest();

    await expect.element(page.getByText("Delegate's Rights")).toBeVisible();
    await expect.element(page.getByText(/delegate's general send settings/i)).toBeVisible();
    await expect.element(page.getByText('Read / Write').first()).toBeVisible();
    await expect.element(page.getByText('Read Only').first()).toBeVisible();
    await expect.element(page.getByText('Send on Behalf of')).toBeVisible();
  });

  it('read and send rights are radio groups with None selected', async () => {
    setupTest();

    const readGroup = page.getByRole('radiogroup', { name: 'Read options' });
    await expect.element(readGroup.getByRole('radio', { name: 'None' })).toBeChecked();
    await expect.element(readGroup.getByRole('radio', { name: 'Read / Write' })).not.toBeChecked();
    await expect.element(readGroup.getByRole('radio', { name: 'Read Only' })).not.toBeChecked();
    const sendGroup = page.getByRole('radiogroup', { name: 'Send options' });
    await expect.element(sendGroup.getByRole('radio', { name: 'None' })).toBeChecked();
    await expect.element(sendGroup.getByRole('radio', { name: 'Send' })).not.toBeChecked();
    await expect
      .element(sendGroup.getByRole('radio', { name: 'Send on Behalf of' }))
      .not.toBeChecked();
    await expect
      .element(page.getByRole('button', { name: /add the account \/ group with selected rights/i }))
      .toBeDisabled();
  });

  it('has no axe violations in the rights to add', async () => {
    setupTest();

    const group = page.getByRole('group', { name: 'Rights to add' });
    await expect.element(group).toBeVisible();

    expect(await getA11yViolations(group.element())).toEqual([]);
  });

  it('choosing Read Only then Read / Write keeps one read right', async () => {
    setupTest();

    const readGroup = page.getByRole('radiogroup', { name: 'Read options' });
    await readGroup.getByRole('radio', { name: 'Read Only' }).click();
    await readGroup.getByRole('radio', { name: 'Read / Write' }).click();

    await expect.element(readGroup.getByRole('radio', { name: 'Read / Write' })).toBeChecked();
    await expect.element(readGroup.getByRole('radio', { name: 'Read Only' })).not.toBeChecked();
    await expect.element(readGroup.getByRole('radio', { name: 'None' })).not.toBeChecked();
  });

  it('choosing Send then Send on Behalf of keeps one send right', async () => {
    setupTest();

    const sendGroup = page.getByRole('radiogroup', { name: 'Send options' });
    await sendGroup.getByRole('radio', { name: 'Send' }).click();
    await sendGroup.getByRole('radio', { name: 'Send on Behalf of' }).click();

    await expect.element(sendGroup.getByRole('radio', { name: 'Send on Behalf of' })).toBeChecked();
    await expect.element(sendGroup.getByRole('radio', { name: 'Send' })).not.toBeChecked();
  });

  it('choosing None again clears the read right', async () => {
    setupTest();

    const readGroup = page.getByRole('radiogroup', { name: 'Read options' });
    await readGroup.getByRole('radio', { name: 'Read Only' }).click();
    await readGroup.getByRole('radio', { name: 'None' }).click();

    await expect.element(readGroup.getByRole('radio', { name: 'None' })).toBeChecked();
    await expect.element(readGroup.getByRole('radio', { name: 'Read Only' })).not.toBeChecked();
  });

  it('sorts delegates into the correct rights tables', async () => {
    setupTest();

    await expect.element(page.getByText('writer@example.com')).toBeVisible();
    await expect.element(page.getByText('reader@example.com')).toBeVisible();
    await expect.element(page.getByText('sender@example.com')).toBeVisible();
  });

  it('revokes a send right from the simplified view via a batch request', async () => {
    setupTest();

    await page.getByText('sender@example.com').click();

    // exact name matching excludes REMOVE ALL: the send table's REMOVE is index 2
    const removeButton = page.getByRole('button', { name: 'REMOVE' }).nth(2);
    await expect.element(removeButton).toBeEnabled();
    await removeButton.click();

    await vi.waitFor(() => expect(mockBatchService).toHaveBeenCalled());
    const batch = mockBatchService.mock.calls[0][0];
    expect(batch.RevokeRightRequest).toHaveLength(1);
    expect(batch.RevokeRightRequest[0].right._content).toBe('sendAs');
    expect(batch.RevokeRightRequest[0].grantee._content).toBe('sender@example.com');
  });

  it('advanced view shows the delegates table and opens the add-delegate wizard', async () => {
    setupTest();

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();

    await expect.element(page.getByText('DELEGATES')).toBeVisible();
    await expect.element(page.getByText('Sharing Options')).toBeVisible();

    await page.getByRole('button', { name: 'ADD NEW' }).click();
    await expect.element(page.getByText('SELECT MODE')).toBeVisible();
  });

  it('each view links to the other one by its name', async () => {
    setupTest();
    const accountsInput = page.getByPlaceholder(/start typing an account/i);

    await expect.element(accountsInput).toBeVisible();
    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();
    await expect.element(page.getByRole('button', { name: 'ADD NEW' })).toBeVisible();
    await expect.element(accountsInput).not.toBeInTheDocument();

    await page.getByRole('button', { name: 'Switch to Simplified View' }).click();
    await expect.element(accountsInput).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'ADD NEW' })).not.toBeInTheDocument();
  });
});

describe('EditAccountDelegatesSection advanced table (browser)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockBatchService.mockResolvedValue({});
  });

  it('shows the empty state when there are no delegates', async () => {
    setupTest({ identitiesList: [] });

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();

    await expect.element(page.getByText('This list is empty.')).toBeVisible();
  });

  it('keeps REMOVE and EDIT disabled until a delegate row is selected', async () => {
    setupTest();

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();

    const removeButton = page.getByRole('button', { name: 'REMOVE' });
    const editButton = page.getByRole('button', { name: 'EDIT' });
    await expect.element(removeButton).toBeDisabled();
    await expect.element(editButton).toBeDisabled();

    await page.getByText('writer@example.com').click();
    await expect.element(removeButton).toBeEnabled();
    await expect.element(editButton).toBeEnabled();
  });

  it('clears the selection once the selected delegate is removed', async () => {
    setupTest();

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();
    await page.getByText('writer@example.com').click();
    await page.getByRole('button', { name: 'REMOVE' }).click();

    await expect.element(page.getByText(/rights deleted successfully/i)).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'REMOVE' })).toBeDisabled();
    await expect.element(page.getByRole('button', { name: 'EDIT' })).toBeDisabled();
  });

  it('removes a selected folder delegate with a folder revoke batch and a snackbar', async () => {
    const refetchGrants = vi.fn();
    setupTest({ refetchGrants });

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();
    await page.getByText('writer@example.com').click();
    await page.getByRole('button', { name: 'REMOVE' }).click();

    await vi.waitFor(() => expect(mockBatchService).toHaveBeenCalled());
    const batch = mockBatchService.mock.calls[0][0];
    expect(batch.RevokeRightRequest).toHaveLength(0);
    expect(batch.FolderActionRequest).toHaveLength(1);
    expect(batch.FolderActionRequest[0].action).toEqual({ op: '!grant', id: 'f-1', zid: 'z-1' });
    await expect.element(page.getByText(/rights deleted successfully/i)).toBeVisible();
    expect(refetchGrants).toHaveBeenCalled();
  });

  it('EDIT opens the wizard prefilled and saving it unchanged sends nothing', async () => {
    setupTest();

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();
    await page.getByText('sender@example.com').click();
    await page.getByRole('button', { name: 'EDIT' }).click();

    await expect.element(page.getByText('Add user on Delegates List')).toBeVisible();

    await page.getByRole('button', { name: 'NEXT' }).click();
    await expect
      .element(page.getByText('Send Mails only (no rights to read folders)'))
      .toBeVisible();
    await expect.element(page.getByRole('radio', { name: /^Send as \(/ })).toBeChecked();

    await page.getByRole('button', { name: 'NEXT' }).click();
    await expect
      .element(page.getByText(/will be able to send mails as jane@example.com/i))
      .toBeVisible();

    await page.getByRole('button', { name: 'ADD', exact: true }).click();

    await expect.element(page.getByText(/updated successfully/i)).toBeVisible();
    await expect.element(page.getByText('Add user on Delegates List')).not.toBeInTheDocument();
    expect(mockBatchService).not.toHaveBeenCalled();
  });

  it('EDIT sends one batch that swaps only the send right that changed', async () => {
    setupTest();

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();
    await page.getByText('sender@example.com').click();
    await page.getByRole('button', { name: 'EDIT' }).click();
    await page.getByRole('button', { name: 'NEXT' }).click();
    await page.getByRole('radio', { name: /^Send on behalf of \(/ }).click();
    await page.getByRole('button', { name: 'NEXT' }).click();
    await page.getByRole('button', { name: 'ADD', exact: true }).click();

    await expect.element(page.getByText(/updated successfully/i)).toBeVisible();
    expect(mockBatchService).toHaveBeenCalledTimes(1);
    const batch = mockBatchService.mock.calls[0][0];
    expect(batch.RevokeRightRequest).toHaveLength(1);
    expect(batch.RevokeRightRequest[0].right._content).toBe('sendAs');
    expect(batch.GrantRightRequest).toHaveLength(1);
    expect(batch.GrantRightRequest[0].grantee._content).toBe('sender@example.com');
    expect(batch.GrantRightRequest[0].right._content).toBe('sendOnBehalfOf');
    expect(batch.FolderActionRequest).toHaveLength(0);
  });

  it('keeps the wizard open and shows the error when saving a delegate fails', async () => {
    mockBatchService.mockResolvedValue({ Fault: [{ Reason: { Text: 'no such grant' } }] });
    setupTest();

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();
    await page.getByText('sender@example.com').click();
    await page.getByRole('button', { name: 'EDIT' }).click();
    await page.getByRole('button', { name: 'NEXT' }).click();
    await page.getByRole('radio', { name: /^Send on behalf of \(/ }).click();
    await page.getByRole('button', { name: 'NEXT' }).click();
    await page.getByRole('button', { name: 'ADD', exact: true }).click();

    await expect.element(page.getByText('no such grant')).toBeVisible();
    await expect.element(page.getByText(/updated successfully/i)).not.toBeInTheDocument();
    await expect.element(page.getByText('Add user on Delegates List')).toBeVisible();
  });

  it('keeps the selection and shows the error when removing a delegate fails', async () => {
    mockBatchService.mockResolvedValue({ Fault: [{ Reason: { Text: 'no such grant' } }] });
    setupTest();

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();
    await page.getByText('writer@example.com').click();
    await page.getByRole('button', { name: 'REMOVE' }).click();

    await expect.element(page.getByText('no such grant')).toBeVisible();
    await expect.element(page.getByText(/deleted successfully/i)).not.toBeInTheDocument();
    await expect.element(page.getByRole('button', { name: 'REMOVE' })).toBeEnabled();
  });

  it('EDIT leaves the loaded delegates as they are until the changes are saved', async () => {
    const identities = structuredClone(IDENTITIES);
    setupTest({ identitiesList: identities });

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();
    await page.getByText('writer@example.com').click();
    await page.getByRole('button', { name: 'EDIT' }).click();
    await expect.element(page.getByText('Add user on Delegates List')).toBeVisible();
    await page.getByRole('button', { name: 'CANCEL' }).click();

    expect(identities).toEqual(IDENTITIES);
  });

  it('completes the add-delegate wizard granting the chosen sending option', async () => {
    const refetchGrants = vi.fn();
    mockAccountListDirectory.mockResolvedValue({
      account: [{ id: 'g-9', name: 'newbie@example.com' }],
    });
    setupTest({ refetchGrants });

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();
    await page.getByRole('button', { name: 'ADD NEW' }).click();
    await expect.element(page.getByText('SELECT MODE')).toBeVisible();

    const searchInput = page.getByRole('combobox', { name: /search here for an account/i });
    await searchInput.fill('new');
    await vi.waitFor(() => expect(mockAccountListDirectory).toHaveBeenCalled(), {
      timeout: 8_000,
    });
    await searchInput.click();
    const suggestion = page.getByText('newbie@example.com');
    await vi.waitFor(() => expect.element(suggestion).toBeVisible(), { timeout: 8_000 });
    await suggestion.click();

    await page.getByRole('button', { name: 'NEXT' }).click();
    await expect.element(page.getByText('What rights will the delegate have?')).toBeVisible();

    await page.getByText('What rights will the delegate have?').click();
    await page.getByText('Send Mails only (no rights to read folders)').click();
    await expect.element(page.getByRole('radio', { name: /^Send on behalf of \(/ })).toBeVisible();
    await page.getByRole('radio', { name: /^Send on behalf of \(/ }).click();

    await page.getByRole('button', { name: 'NEXT' }).click();
    await expect
      .element(page.getByText(/will be able to send mails on behalf of jane@example.com/i))
      .toBeVisible();

    await page.getByRole('button', { name: 'ADD', exact: true }).click();

    await vi.waitFor(() => expect(mockBatchService).toHaveBeenCalled());
    const batch = mockBatchService.mock.calls[0][0];
    expect(batch.GrantRightRequest).toHaveLength(1);
    expect(batch.GrantRightRequest[0].right._content).toBe('sendOnBehalfOf');
    expect(batch.GrantRightRequest[0].grantee._content).toBe('newbie@example.com');
    expect(batch.FolderActionRequest).toHaveLength(0);
    await expect.element(page.getByText('DELEGATES')).toBeVisible();
    await expect.element(page.getByText(/created successfully/i)).toBeVisible();
    expect(refetchGrants).toHaveBeenCalled();
  });

  it('keeps NEXT disabled until a delegate is picked', async () => {
    mockAccountListDirectory.mockResolvedValue({
      account: [{ id: 'g-9', name: 'newbie@example.com' }],
    });
    setupTest();

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();
    await page.getByRole('button', { name: 'ADD NEW' }).click();
    const nextButton = page.getByRole('button', { name: 'NEXT' });
    await expect.element(nextButton).toBeDisabled();

    await page.getByRole('combobox', { name: /search here for an account/i }).fill('new');
    const suggestion = page.getByText('newbie@example.com');
    await vi.waitFor(() => expect.element(suggestion).toBeVisible(), { timeout: 8_000 });
    await suggestion.click();
    await expect.element(nextButton).toBeEnabled();
  });

  it('keeps NEXT disabled until a sending mode is chosen for a send option', async () => {
    setupTest();

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();
    await page.getByText('writer@example.com').click();
    await page.getByRole('button', { name: 'EDIT' }).click();
    await page.getByRole('button', { name: 'NEXT' }).click();
    await page.getByText('What rights will the delegate have?').click();
    await page.getByText('Send Mails only (no rights to read folders)').click();

    const nextButton = page.getByRole('button', { name: 'NEXT' });
    await expect.element(nextButton).toBeDisabled();
    await page.getByRole('radio', { name: /^Send as \(/ }).click();
    await expect.element(nextButton).toBeEnabled();
  });

  it('shares all folders when a read option is chosen', async () => {
    setupTest();

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();
    await page.getByText('sender@example.com').click();
    await page.getByRole('button', { name: 'EDIT' }).click();
    await page.getByRole('button', { name: 'NEXT' }).click();
    await page.getByText('What rights will the delegate have?').click();
    await page.getByText('Read Mails only (no rights to send mails)').click();

    await expect
      .element(page.getByRole('group', { name: 'Shared folders' }).getByRole('definition'))
      .toHaveTextContent('All Folders ( it includes also folders that will be created later on)');
    await expect.element(page.getByRole('button', { name: 'NEXT' })).toBeEnabled();
  });

  it('disables ADD while the delegate is being saved', async () => {
    mockBatchService.mockReturnValue(new Promise(() => {}));
    setupTest();

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();
    await page.getByText('sender@example.com').click();
    await page.getByRole('button', { name: 'EDIT' }).click();
    await page.getByRole('button', { name: 'NEXT' }).click();
    await page.getByRole('radio', { name: /^Send on behalf of \(/ }).click();
    await page.getByRole('button', { name: 'NEXT' }).click();
    const addButton = page.getByRole('button', { name: 'ADD', exact: true });
    await addButton.click();

    await vi.waitFor(() => expect(mockBatchService).toHaveBeenCalled());
    await expect.element(addButton).toBeDisabled();
  });

  it('CANCEL closes the wizard and BACK returns to the previous step', async () => {
    setupTest();

    await page.getByRole('button', { name: 'Switch to Advanced View' }).click();
    await page.getByText('sender@example.com').click();
    await page.getByRole('button', { name: 'EDIT' }).click();
    await expect.element(page.getByText('SELECT MODE')).toBeVisible();

    await page.getByRole('button', { name: 'NEXT' }).click();
    await expect.element(page.getByText('What rights will the delegate have?')).toBeVisible();

    await page.getByRole('button', { name: 'BACK' }).click();
    await expect
      .element(page.getByRole('combobox', { name: /search here for an account/i }))
      .toBeVisible();

    await page.getByRole('button', { name: 'CANCEL' }).click();
    await expect.element(page.getByText('DELEGATES')).toBeVisible();
    await expect.element(page.getByText('SELECT MODE')).not.toBeInTheDocument();
  });
});

describe('EditAccountDelegatesSection simplified rights actions (browser)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockBatchService.mockResolvedValue({});
  });

  it('keeps the add-rights button disabled without an account and without a checked right', async () => {
    setupTest();

    const addButton = page.getByRole('button', {
      name: /add the account \/ group with selected rights/i,
    });
    await expect.element(addButton).toBeDisabled();

    await page.getByText('Send', { exact: true }).click();
    await expect.element(addButton).toBeDisabled();
  });

  it('grants the send right to an account picked from the chip search', async () => {
    mockAccountListDirectory.mockResolvedValue({
      account: [{ id: 'a-9', name: 'newbie@example.com' }],
    });
    setupTest();

    const addButton = page.getByRole('button', {
      name: /add the account \/ group with selected rights/i,
    });
    const chipInput = page.getByPlaceholder(/start typing an account/i);
    await userEvent.type(chipInput, 'newbie');
    await vi.waitFor(() => expect(mockAccountListDirectory).toHaveBeenCalled(), {
      timeout: 8_000,
    });
    const suggestion = page.getByText('newbie@example.com');
    await vi.waitFor(() => expect.element(suggestion).toBeVisible(), { timeout: 8_000 });
    await suggestion.click();

    await page.getByText('Send', { exact: true }).click();
    await expect.element(addButton).toBeEnabled();
    await addButton.click();

    await vi.waitFor(() => expect(mockBatchService).toHaveBeenCalled());
    const batch = mockBatchService.mock.calls[0][0];
    expect(batch.GrantRightRequest).toHaveLength(1);
    expect(batch.GrantRightRequest[0].right._content).toBe('sendAs');
    expect(batch.GrantRightRequest[0].grantee._content).toBe('newbie@example.com');
    // newbie has no Send on Behalf of right to revoke
    expect(batch.RevokeRightRequest).toHaveLength(0);
    expect(batch.FolderActionRequest).toHaveLength(0);
    await expect.element(page.getByText(/created successfully/i)).toBeVisible();
    await expect.element(addButton).toBeDisabled();
  });

  it('keeps the selection and shows the error when adding the rights fails', async () => {
    mockBatchService.mockResolvedValue({ Fault: [{ Reason: { Text: 'permission denied' } }] });
    mockAccountListDirectory.mockResolvedValue({
      account: [{ id: 'a-9', name: 'newbie@example.com' }],
    });
    setupTest();

    const chipInput = page.getByPlaceholder(/start typing an account/i);
    await userEvent.type(chipInput, 'newbie');
    const suggestion = page.getByText('newbie@example.com');
    await vi.waitFor(() => expect.element(suggestion).toBeVisible(), { timeout: 8_000 });
    await suggestion.click();
    await page.getByText('Send', { exact: true }).click();
    const addButton = page.getByRole('button', {
      name: /add the account \/ group with selected rights/i,
    });
    await addButton.click();

    await expect.element(page.getByText('permission denied')).toBeVisible();
    await expect.element(page.getByText(/created successfully/i)).not.toBeInTheDocument();
    await expect.element(addButton).toBeEnabled();
  });

  it('shows the error and no success message when removing a right fails', async () => {
    mockBatchService.mockResolvedValue({ Fault: [{ Reason: { Text: 'permission denied' } }] });
    setupTest();

    await page.getByText('sender@example.com').click();
    await page.getByRole('button', { name: 'REMOVE' }).nth(2).click();

    await expect.element(page.getByText('permission denied')).toBeVisible();
    await expect.element(page.getByText(/deleted successfully/i)).not.toBeInTheDocument();
  });

  it('disables the add-rights button while the rights are being added', async () => {
    mockBatchService.mockReturnValue(new Promise(() => {}));
    mockAccountListDirectory.mockResolvedValue({
      account: [{ id: 'a-9', name: 'newbie@example.com' }],
    });
    setupTest();

    await userEvent.type(page.getByPlaceholder(/start typing an account/i), 'newbie');
    const suggestion = page.getByText('newbie@example.com');
    await vi.waitFor(() => expect.element(suggestion).toBeVisible(), { timeout: 8_000 });
    await suggestion.click();
    await page.getByText('Send', { exact: true }).click();
    const addButton = page.getByRole('button', {
      name: /add the account \/ group with selected rights/i,
    });
    await addButton.click();

    await vi.waitFor(() => expect(mockBatchService).toHaveBeenCalled());
    await expect.element(addButton).toBeDisabled();
  });

  it('read-only prevails over read/write when both options are toggled', async () => {
    mockAccountListDirectory.mockResolvedValue({
      account: [{ id: 'a-9', name: 'newbie@example.com' }],
    });
    setupTest();

    const chipInput = page.getByPlaceholder(/start typing an account/i);
    await userEvent.type(chipInput, 'newbie');
    await vi.waitFor(() => expect(mockAccountListDirectory).toHaveBeenCalled(), {
      timeout: 8_000,
    });
    const suggestion = page.getByText('newbie@example.com');
    await vi.waitFor(() => expect.element(suggestion).toBeVisible(), { timeout: 8_000 });
    await suggestion.click();

    await page.getByText('Read / Write', { exact: true }).first().click();
    await page.getByText('Read Only', { exact: true }).first().click();

    const addButton = page.getByRole('button', {
      name: /add the account \/ group with selected rights/i,
    });
    await expect.element(addButton).toBeEnabled();
    await addButton.click();

    await vi.waitFor(() => expect(mockBatchService).toHaveBeenCalled());
    const batch = mockBatchService.mock.calls[0][0];
    expect(batch.GrantRightRequest).toHaveLength(0);
    expect(batch.RevokeRightRequest).toHaveLength(0);
    expect(batch.FolderActionRequest).toHaveLength(1);
    expect(batch.FolderActionRequest[0].action.grant.perm).toBe('r');
    await expect.element(addButton).toBeDisabled();
  });

  it('adds the chosen rights and resets both groups to None', async () => {
    mockAccountListDirectory.mockResolvedValue({
      account: [{ id: 'a-9', name: 'newbie@example.com' }],
    });
    setupTest();

    await userEvent.type(page.getByPlaceholder(/start typing an account/i), 'newbie');
    const suggestion = page.getByText('newbie@example.com');
    await vi.waitFor(() => expect.element(suggestion).toBeVisible(), { timeout: 8_000 });
    await suggestion.click();

    const readGroup = page.getByRole('radiogroup', { name: 'Read options' });
    const sendGroup = page.getByRole('radiogroup', { name: 'Send options' });
    await readGroup.getByRole('radio', { name: 'Read Only' }).click();
    await sendGroup.getByRole('radio', { name: 'Send on Behalf of' }).click();
    const addButton = page.getByRole('button', {
      name: /add the account \/ group with selected rights/i,
    });
    await addButton.click();

    await vi.waitFor(() => expect(mockBatchService).toHaveBeenCalled());
    const batch = mockBatchService.mock.calls[0][0];
    expect(batch.GrantRightRequest).toHaveLength(1);
    expect(batch.GrantRightRequest[0].right._content).toBe('sendOnBehalfOf');
    expect(batch.FolderActionRequest).toHaveLength(1);
    expect(batch.FolderActionRequest[0].action.grant.perm).toBe('r');
    await expect.element(page.getByText(/created successfully/i)).toBeVisible();
    await expect.element(readGroup.getByRole('radio', { name: 'None' })).toBeChecked();
    await expect.element(sendGroup.getByRole('radio', { name: 'None' })).toBeChecked();
    await expect.element(addButton).toBeDisabled();
  });
});
