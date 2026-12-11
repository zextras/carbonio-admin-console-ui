import {expect, type Page} from '@playwright/test';
import {sideSecondaryMailMenu} from '../../ApplicationLogic/Application/ApplicationUILogic/Components/Mails/SideSecondaryMailMenu';
import {sideMenu} from '../../ApplicationLogic/Application/ApplicationUILogic/Components/SideMenu';

export async function ensureMailTabReady(page: Page): Promise<void> {
  const timesToRepeat = 3;
  const nav = sideMenu(page);
  const mailMenu = sideSecondaryMailMenu(page);
  for (let counter = 0; counter < timesToRepeat; counter++) {
    try {
      await expect(nav.mainContainer).toBeVisible();
      await expect(mailMenu.expandFolderButton).toBeVisible();
      try {
        await expect(mailMenu.inboxFolder).toBeVisible({timeout: 5000});
      } catch {
        await mailMenu.expandFolderButton.click();
      }
      await expect(mailMenu.inboxFolder).toBeVisible({timeout: 5000});
      return;
    } catch {
      await page.reload();
    }
  }
}
