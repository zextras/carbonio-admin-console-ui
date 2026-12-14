import type {Locator, Page} from '@playwright/test';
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

  async function openFolder(folder: Locator) {
    await mainContainer.waitFor({state: 'visible', timeout: 30000});
    if (!(await inboxFolder.isVisible().catch(() => false))) {
      await expandFolderButton.click().catch(() => {});
    }
    await inboxFolder.waitFor({state: 'visible', timeout: 30000});
    await folder.click();
  }

  const openSentFolder = async () => await openFolder(sentFolder);

  // No accessible name in mails: the delegated account's expander and folders have no name of their own; the delegated
  // account is listed after the user's own, so its are the second ones.
  const delegatedExpandFolderButton = expandFolderButton.nth(1);
  const delegatedInboxFolder = inboxFolder.nth(1);

  return {
    expandFolderButton,
    delegatedExpandFolderButton,
    delegatedInboxFolder,
    inboxFolder,
    sentFolder,
    userAccountSection,
    userNameDelegatedSection,
    openSentFolder,
  };
}
