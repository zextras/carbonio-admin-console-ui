import type {Locator, Page} from '@playwright/test';
import {appLocators} from '../Pages/BaseApplicationPage';

export function headerMenu(page: Page) {
  // No accessible name in shell: the header is not a banner landmark.
  const mainContainer = page.locator('[data-testid="MainHeaderContainer"]');
  // No accessible name in shell: the New dropdown has no menu role; its entries are plain text.
  const dropdownContainer = page.locator(appLocators.dropdownLocator);

  // No accessible name in shell: the arrow button next to "New" has no name.
  const newItemMenuButton = mainContainer.locator('button[data-testid="NewItemButton"] + button');
  const newItemButton = mainContainer.getByRole('button', {name: 'New', exact: true});

  const newEmailOption = dropdownContainer.getByText('New E-mail', {exact: true});
  const createWscChatOption = dropdownContainer.getByText('New Chat', {exact: true});
  const createVirtualRoomOption = dropdownContainer.getByText('New Virtual Room', {exact: true});

  // No accessible name in shell: the logo container has no name.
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
      // No accessible name in shell: the new-item modal has no dialog role; the first one is the one just opened.
      await page.locator(appLocators.modalWindowLocator).first().waitFor({state: 'visible'});
      await dropdownContainer.waitFor({state: 'hidden', timeout: 5000}).catch(() => {});
      return;
    }
    await option.click();
  }

  const selectNewEmail = async () => await openNewItemMenu(newEmailOption);
  const selectCreateNewChatWsc = async () => await openNewItemMenu(createWscChatOption);

  // No accessible name in shell: the custom header logo has no name; it is identified by its URL.
  const logo = (src: string) => mainContainer.locator(`[src="${src}"]`);
  // No accessible name in shell: the logo image has no name; the first svg/img in the logo container is the logo.
  const mainLogoImage = mainLogo.locator('svg, img').first();

  return {
    mainContainer,
    logo,
    mainLogoImage,
    newItemMenuButton,
    newItemButton,
    createWscChatOption,
    createVirtualRoomOption,
    mainLogo,
    selectNewEmail,
    selectCreateNewChatWsc,
  };
}
