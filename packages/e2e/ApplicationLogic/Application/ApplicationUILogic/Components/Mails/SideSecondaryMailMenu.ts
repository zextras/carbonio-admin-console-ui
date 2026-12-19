import type {Page} from '@playwright/test';
import {appLocators} from '../../Pages/BaseApplicationPage';

export function sideSecondaryMailMenu(page: Page) {
  // No accessible name in mails: the folder bar has no name; each account's folders are a region named only by the
  // account's avatar initials and display name.
  const mainContainer = page.locator(appLocators.sideSecondaryBarLocator);

  // No accessible name in mails: the account expanders are icon-only buttons with no name.
  const expandFolderButton = mainContainer.locator(appLocators.expandFoldersLocator);

  // Folder buttons are named by their label plus the unread count ("Inbox 1"), so a folder is found by its label text.
  const inboxFolder = mainContainer.getByText('Inbox', {exact: true});
  const sentFolder = mainContainer.getByText('Sent', {exact: true});

  // No accessible name in mails: the own account's section is a region named by initials and display name only.
  const userAccountSection = mainContainer.locator('[data-testid="accordion-folder-item-1"]');
  // No accessible name in mails: a delegated account's section is a region named by initials and display name only.
  const userNameDelegatedSection = (userName: string) =>
      mainContainer
        .locator('[data-testid^="accordion-folder-item-"]')
        .getByText(userName, {exact: true});

  // A delegated account is found by its address, not by its position: the user can see the mailboxes of several
  // accounts. Its header is a button holding the address and the expander; once expanded, its folders are shown
  // under the header's parent.
  // No accessible name in mails: the expander is an icon-only button with no name.
  const delegatedAccountHeader = (userName: string) =>
    mainContainer.getByRole('button').filter({has: page.getByText(userName, {exact: true})});
  const delegatedExpandFolderButton = (userName: string) =>
    delegatedAccountHeader(userName).locator(appLocators.expandFoldersLocator);
  const delegatedInboxFolder = (userName: string) =>
    delegatedAccountHeader(userName).locator('xpath=..').getByText('Inbox', {exact: true});

  return {
    expandFolderButton,
    delegatedExpandFolderButton,
    delegatedInboxFolder,
    inboxFolder,
    sentFolder,
    userAccountSection,
    userNameDelegatedSection,
  };
}
