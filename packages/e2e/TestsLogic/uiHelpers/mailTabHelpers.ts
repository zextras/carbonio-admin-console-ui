import {expect, Locator} from '@playwright/test';
import {PageManager} from '../../ApplicationLogic/Application/ApplicationUILogic/Pages/PageManager';

export async function ensureMailTabReady(pageManager: PageManager, timeout = 60000) {
  const timesToRepeat = 3;
  let counter = 0;
  while (counter < timesToRepeat) {
    try {
      await expect(pageManager.sideMenu.Containers.MainContainer).toBeVisible();
      await expect(pageManager.sideSecondaryMailMenu.Buttons.ExpandFolder).toBeVisible();
      try {
        await expect(pageManager.sideSecondaryMailMenu.MailFolders.Inbox).toBeVisible({timeout: 5000});
      } catch {
        await pageManager.sideSecondaryMailMenu.Buttons.ExpandFolder.click();
      }
      await expect(pageManager.sideSecondaryMailMenu.MailFolders.Inbox).toBeVisible({timeout: 5000});
      return;
    } catch(error) {
      await pageManager.page.reload();
    }
    counter++;
  }
}


//   const inbox = pageManager.sideSecondaryMailMenu.MailFolders.Inbox;
//   await ensureAppShellReady(pageManager);

//   let attempts = 0;
//   await expect.poll(async () => {
//     if (await inbox.isVisible()) {
//       return true;
//     }
//     attempts++;
//     if (attempts % 3 === 0) {
//       await pageManager.page.reload();
//       await ensureAppShellReady(pageManager);
//     }
//     await pageManager.sideMenu.OpenMenuTab(pageManager.sideMenu.SideMenuTabs.Mail);
//     const expandFolder = pageManager.sideSecondaryMailMenu.Buttons.ExpandFolder;
//     if (await expandFolder.isVisible().catch(() => false)) {
//       await expandFolder.click().catch(() => {});
//     }
//     return false;
//   }, {timeout, message: 'Mail tab (Inbox) did not become ready'}).toBe(true);
// }

export async function openMailInbox(pageManager: PageManager, mailLocator?: Locator) {
  await ensureMailTabReady(pageManager);
  if (mailLocator) {
    await pageManager.baseApplicationPage.DoAnActionAfterReloadIfElementIsHidden(
      mailLocator,
      pageManager.sideSecondaryMailMenu.OpenMailFolder.Inbox,
    );
  } else {
    await pageManager.sideSecondaryMailMenu.OpenMailFolder.Inbox();
  }
}
