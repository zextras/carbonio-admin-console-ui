import type {Locator, Page} from '@playwright/test';
import {appLocators} from '../../Pages/BaseApplicationPage';

export function sideSecondaryMailMenu(page: Page) {
  const mainContainer = page.locator(appLocators.sideSecondaryBarLocator);

  const expandFolderButton = mainContainer.locator(appLocators.expandFoldersLocator);

  const inboxFolder = mainContainer.locator('[data-component="Text"]:text-is("Inbox")');
  const sentFolder = mainContainer.locator('"Sent"');

  const userAccountSection = mainContainer.locator('[data-testid="accordion-folder-item-1"]');
  const userNameDelegatedSection = (userName: string) =>
      mainContainer
        .locator('[data-testid^="accordion-folder-item-"]')
        .locator(`[data-component="Text"]:text-is("${userName}")`);

  async function openFolder(folder: Locator) {
    await mainContainer.waitFor({state: 'visible', timeout: 30000});
    if (!(await inboxFolder.isVisible().catch(() => false))) {
      await expandFolderButton.click().catch(() => {});
    }
    await inboxFolder.waitFor({state: 'visible', timeout: 30000});
    await folder.click();
  }

  const openSentFolder = async () => await openFolder(sentFolder);

  return {
    expandFolderButton,
    inboxFolder,
    sentFolder,
    userAccountSection,
    userNameDelegatedSection,
    openSentFolder,
  };
}
