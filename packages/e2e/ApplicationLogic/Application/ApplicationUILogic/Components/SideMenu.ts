import type {Locator, Page} from '@playwright/test';

export function sideMenu(page: Page) {
  // No accessible name in shell: the module bar has no navigation landmark and its buttons are icon-only with no name,
  // so each module is reached by its icon (Locator rule 4); the first icon is the module button.
  const mainContainer = page.locator('[data-testid="SideMenuContainer"]');

  // No accessible name in shell: the Chats module button has no name; the first WscOutline icon is that button's.
  const chatsWscTab = mainContainer.getByTestId('icon: WscOutline').first();
  // No accessible name in shell: the Settings module button has no name; its icon test id carries a prefix.
  const settingsTab = mainContainer.locator('[data-testid*="SettingsModOutline"]');
  // No accessible name in shell: module buttons have no name; the first matching icon is the module button's.
  const moduleIcon = (icon: string) => mainContainer.getByTestId(`icon: ${icon}`).first();

  async function openMenuTab(tab: Locator) {
    // performance issue - starting page is loaded longer than previously
    await tab.click({timeout: 20000});
  }

  return {
    mainContainer,
    chatsWscTab,
    settingsTab,
    moduleIcon,
    openMenuTab,
  };
}
