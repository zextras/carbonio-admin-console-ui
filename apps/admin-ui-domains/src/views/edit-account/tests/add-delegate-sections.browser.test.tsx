/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { getA11yViolations, getQueryClient, setupBrowserTest } from 'admin-ui-test-utils';
import { type ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { type Locator, page, userEvent } from 'vitest/browser';

import {
	MANAGE_NO_SEND,
	READ_MAILS_ONLY,
	SEND_MAILS_ONLY,
	SEND_READ_MANAGE_MAILS,
} from '../../../constants';
import { DelegateAddSection } from '../add-delegate-section/delegate-add-section';
import { DelegateSetRightsSection } from '../add-delegate-section/delegate-setright-section';
import { AccountFormTestProvider } from './account-form-test-provider';

const VALUES = {
	zimbraId: 'self-id',
	name: 'jane@example.com',
	zimbraMailDeliveryAddress: 'jane@example.com',
};

function setupSection(ui: ReactElement, contextOverrides: Record<string, unknown> = {}): void {
	const queryClient = getQueryClient();
	queryClient.setQueryData(['advanced-supported'], { supported: true });

	setupBrowserTest(
		<AccountFormTestProvider values={VALUES} contextOverrides={contextOverrides}>
			{ui}
		</AccountFormTestProvider>,
		{ queryClient },
	);
}

const ALL_FOLDERS = 'All Folders ( it includes also folders that will be created later on)';

const DELEGATE = [{ name: 'partner@example.com', type: 'usr' }];

/** Send as hides the delegate; send on behalf of shows both addresses. */
const SEND_AS_OPTION = 'Send as (recipients will see jane@example.com as the sender)';
const SEND_ON_BEHALF_OPTION =
	'Send on behalf of (recipients will see partner@example.com on behalf of jane@example.com)';

/** The sending option radios, found whatever addresses their descriptions hold. */
const SEND_AS_RADIO = { name: /^Send as \(/ };
const SEND_ON_BEHALF_RADIO = { name: /^Send on behalf of \(/ };

/** The read-only "Shared folders" field of the wizard. */
function sharedFolders() {
	return page.getByRole('group', { name: 'Shared folders' });
}

function selectRights(rightsLabel: string): Promise<void> {
	return page.getByText('What rights will the delegate have?').click().then(() =>
		page.getByText(rightsLabel).click(),
	);
}

/** Left edge, in pixels, of the element a locator finds. */
function leftOf(locator: Locator): number {
	return locator.element().getBoundingClientRect().left;
}

describe('DelegateSetRightsSection (browser)', () => {
	it('shows only the rights select when no rights are chosen yet', async () => {
		setupSection(<DelegateSetRightsSection />);

		await expect.element(page.getByText('Delegate`s rights')).toBeVisible();
		await expect.element(page.getByText('What rights will the delegate have?')).toBeVisible();
		await expect.element(page.getByText('Sending Options')).not.toBeInTheDocument();
		await expect.element(sharedFolders()).not.toBeInTheDocument();
	});

	it('changing the rights to send-only reveals the sending options radios', async () => {
		setupSection(<DelegateSetRightsSection />);

		await selectRights('Send Mails only (no rights to read folders)');

		await expect.element(page.getByText('Sending Options')).toBeVisible();
		await expect.element(page.getByRole('radio', SEND_AS_RADIO)).toBeVisible();
		await expect.element(page.getByRole('radio', SEND_ON_BEHALF_RADIO)).toBeVisible();
		await expect.element(sharedFolders()).not.toBeInTheDocument();
	});

	it('groups the sending options in a radiogroup named by its heading', async () => {
		setupSection(<DelegateSetRightsSection />);

		await selectRights('Send Mails only (no rights to read folders)');

		const group = page.getByRole('radiogroup', { name: 'Sending Options' });
		await expect.element(group.getByRole('radio', SEND_AS_RADIO)).toBeVisible();
		await expect.element(group.getByRole('radio', SEND_ON_BEHALF_RADIO)).toBeVisible();
	});

	it('has no axe violations in the sending options', async () => {
		setupSection(<DelegateSetRightsSection />);

		await selectRights('Send Mails only (no rights to read folders)');

		const group = page.getByRole('radiogroup', { name: 'Sending Options' });
		await expect.element(group).toBeVisible();

		expect(await getA11yViolations(group.element())).toEqual([]);
	});

	it('stores the sending option the user picks, by mouse or keyboard', async () => {
		setupSection(<DelegateSetRightsSection />);

		await selectRights('Send Mails only (no rights to read folders)');

		await page.getByRole('radio', SEND_ON_BEHALF_RADIO).click();
		await expect.element(page.getByRole('radio', SEND_ON_BEHALF_RADIO)).toBeChecked();
		await userEvent.keyboard('{ArrowUp}');
		await expect.element(page.getByRole('radio', SEND_AS_RADIO)).toBeChecked();
		await expect.element(page.getByRole('radio', SEND_ON_BEHALF_RADIO)).not.toBeChecked();
	});

	it('describes what recipients see for each sending option', async () => {
		setupSection(<DelegateSetRightsSection />, {
			deligateDetail: { grantee: DELEGATE, delegeteRights: SEND_MAILS_ONLY },
		});

		await expect.element(page.getByRole('radio', { name: SEND_AS_OPTION })).toBeVisible();
		await expect.element(page.getByRole('radio', { name: SEND_ON_BEHALF_OPTION })).toBeVisible();
	});

	it('read-only rights say all folders are shared and keep the sending options hidden', async () => {
		setupSection(<DelegateSetRightsSection />);

		await selectRights('Read Mails only (no rights to send mails)');

		await expect.element(sharedFolders().getByRole('definition')).toHaveTextContent(ALL_FOLDERS);
		await expect.element(page.getByText('Sending Options')).not.toBeInTheDocument();
	});

	it('offers no choice of folders', async () => {
		setupSection(<DelegateSetRightsSection />, {
			deligateDetail: { delegeteRights: MANAGE_NO_SEND },
		});

		await expect.element(sharedFolders()).toBeVisible();
		await expect.element(page.getByRole('radio', { name: /folders/i })).not.toBeInTheDocument();
	});

	it('manage rights reveal both the sending options and the shared folders', async () => {
		setupSection(<DelegateSetRightsSection />);

		await selectRights(
			'Send, Read and Manage Mails (all of the above, includes permission to administer folders)',
		);

		await expect.element(page.getByText('Sending Options')).toBeVisible();
		await expect.element(sharedFolders().getByRole('definition')).toHaveTextContent(ALL_FOLDERS);
	});

	it('marks the stored sending option as the checked radio', async () => {
		setupSection(<DelegateSetRightsSection />, {
			deligateDetail: {
				delegeteRights: SEND_MAILS_ONLY,
				right: [{ _content: 'sendAs' }],
			},
		});

		await expect.element(page.getByRole('radio', SEND_AS_RADIO)).toBeChecked();
		await expect.element(page.getByRole('radio', SEND_ON_BEHALF_RADIO)).not.toBeChecked();

		await page.getByRole('radio', SEND_ON_BEHALF_RADIO).click();
		await expect.element(page.getByRole('radio', SEND_ON_BEHALF_RADIO)).toBeVisible();
	});

	it('aligns the shared folders to the left, under the rights select', async () => {
		setupSection(<DelegateSetRightsSection />, {
			deligateDetail: { delegeteRights: READ_MAILS_ONLY },
		});

		const sharedFoldersLabel = sharedFolders().getByRole('term');
		const rightsSelect = page.getByRole('button', { name: 'What rights will the delegate have?' });
		await expect.element(sharedFoldersLabel).toBeVisible();
		// The select's visible box is the parent of its trigger button, which is inset in it.
		const selectBox = rightsSelect.element().parentElement as HTMLElement;
		expect(
			Math.abs(leftOf(sharedFoldersLabel) - selectBox.getBoundingClientRect().left),
		).toBeLessThan(1);
	});
});

describe('DelegateAddSection (browser)', () => {
	it('summarizes a send-as delegate with its derived rights label and sending option', async () => {
		setupSection(<DelegateAddSection />, {
			deligateDetail: {
				grantee: [{ name: 'partner@example.com', type: 'usr' }],
				right: [{ _content: 'sendAs' }],
				delegeteRights: SEND_READ_MANAGE_MAILS,
			},
		});

		await expect
			.element(page.getByText(/will be able to send mails as jane@example.com/i))
			.toBeVisible();
		await expect
			.element(
				page.getByText(
					'Send, Read and Manage Mails (all of the above, includes permission to administer folders)',
				),
			)
			.toBeVisible();
		await expect.element(page.getByText('Sending Options')).toBeVisible();
		await expect.element(page.getByText(SEND_AS_OPTION)).toBeVisible();
	});

	it('summarizes a send-on-behalf delegate', async () => {
		setupSection(<DelegateAddSection />, {
			deligateDetail: {
				grantee: [{ name: 'partner@example.com', type: 'usr' }],
				right: [{ _content: 'sendOnBehalfOf' }],
				delegeteRights: SEND_MAILS_ONLY,
			},
		});

		await expect
			.element(page.getByText(/will be able to send mails on behalf of jane@example.com/i))
			.toBeVisible();
		await expect
			.element(page.getByText('Send Mails only (no rights to read folders)'))
			.toBeVisible();
		await expect.element(page.getByText(SEND_ON_BEHALF_OPTION)).toBeVisible();
		await expect.element(sharedFolders()).not.toBeInTheDocument();
	});

	it('hides the sending options for read-only delegates', async () => {
		setupSection(<DelegateAddSection />, {
			deligateDetail: {
				grantee: [{ name: 'reader@example.com', type: 'usr' }],
				delegeteRights: READ_MAILS_ONLY,
			},
		});

		await expect
			.element(page.getByText(/will be able to send mails on behalf of jane@example.com/i))
			.toBeVisible();
		await expect.element(page.getByText('Read Mails only (no rights to send mails)')).toBeVisible();
		await expect.element(page.getByText('Sending Options')).not.toBeInTheDocument();
		await expect.element(sharedFolders().getByRole('definition')).toHaveTextContent(ALL_FOLDERS);
	});

	it('aligns the shared folders to the left, under the delegate rights', async () => {
		setupSection(<DelegateAddSection />, {
			deligateDetail: {
				grantee: [{ name: 'reader@example.com', type: 'usr' }],
				delegeteRights: READ_MAILS_ONLY,
			},
		});

		const sharedFoldersLabel = sharedFolders().getByRole('term');
		const rightsLabel = page.getByRole('group', { name: 'Delegate`s rights' }).getByRole('term');
		await expect.element(sharedFoldersLabel).toBeVisible();
		expect(Math.abs(leftOf(sharedFoldersLabel) - leftOf(rightsLabel))).toBeLessThan(1);
	});
});
