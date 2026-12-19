import {expect, type Page} from '@playwright/test';
import {sideSecondaryMailMenu} from '../../ApplicationLogic/Application/ApplicationUILogic/Components/Mails/SideSecondaryMailMenu';
import {sideMenu} from '../../ApplicationLogic/Application/ApplicationUILogic/Components/SideMenu';

// The mail app opens with the signed-in account's folders expanded, so its Inbox shows once the app has
// loaded. Fails here, at this step, when it does not.
export async function ensureMailTabReady(page: Page): Promise<void> {
  await expect(sideMenu(page).mainContainer, 'The end-user app should be loaded').toBeVisible();
  await expect(sideSecondaryMailMenu(page).inboxFolder, 'The Inbox should be shown').toBeVisible();
}
