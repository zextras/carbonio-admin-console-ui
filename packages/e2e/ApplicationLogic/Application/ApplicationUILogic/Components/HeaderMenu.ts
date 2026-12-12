import type {Locator, Page} from '@playwright/test';
import {appLocators} from '../Pages/BaseApplicationPage';

export function headerMenu(page: Page) {
  const mainContainer = page.locator('[data-testid="MainHeaderContainer"]');
  const dropdownContainer = page.locator(appLocators.dropdownLocator);

  const newItemMenuButton = mainContainer.locator('button[data-testid="NewItemButton"] + button');
  const newItemButton = mainContainer.locator('button[data-testid="NewItemButton"]');

  const newEmailOption = dropdownContainer.locator('"New E-mail"');
  const createWscChatOption = dropdownContainer.locator('"New Chat"');
  const createVirtualRoomOption = dropdownContainer.locator('"New Virtual Room"');

  const mainLogo = mainContainer.locator('[data-testid="HeaderMainLogoContainer"]');

  async function openNewItemMenu(option: Locator, item?: Locator) {
    if (!(await dropdownContainer.isVisible())) {
      await newItemMenuButton.click();
    }
    await dropdownContainer.waitFor({state: 'visible'});
    await option.waitFor({state: 'visible'});
    await option.hover();
    if (item) {
      await item.waitFor({state: 'visible'});
      await item.click();
      await page.locator(appLocators.modalWindowLocator).first().waitFor({state: 'visible'});
      await dropdownContainer.waitFor({state: 'hidden', timeout: 5000}).catch(() => {});
      return;
    }
    await option.click();
  }

  const selectNewEmail = async () => await openNewItemMenu(newEmailOption);
  const selectCreateNewChatWsc = async () => await openNewItemMenu(createWscChatOption);

  return {
    mainContainer,
    newItemMenuButton,
    newItemButton,
    createWscChatOption,
    createVirtualRoomOption,
    mainLogo,
    selectNewEmail,
    selectCreateNewChatWsc,
  };
}
