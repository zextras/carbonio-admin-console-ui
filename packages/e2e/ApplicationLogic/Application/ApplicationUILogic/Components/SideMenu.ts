import type {Locator, Page} from '@playwright/test';

export function sideMenu(page: Page) {
  const mainContainer = page.locator('[data-testid="SideMenuContainer"]');

  const chatsWscTab = mainContainer.locator('[data-testid="icon: WscOutline"] >> nth=0');
  const settingsTab = mainContainer.locator('[data-testid*="SettingsModOutline"]');
  const moduleIcon = (icon: string) => mainContainer.locator(`[data-testid="icon: ${icon}"]`).first();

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
