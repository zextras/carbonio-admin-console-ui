import {type Page} from '@playwright/test';
import {clickAndAwaitNotification} from '../../../adminActions';
import {notifications} from '../../../../Application/appData/appConstants';
import {domainsSideMenu} from './DomainsSideMenu';

export async function createDomain(page: Page, domainName: string): Promise<void> {
  const sideMenu = domainsSideMenu(page);
  const createTab = domainsCreateTab(page);
  await sideMenu.createButton.click();
  await sideMenu.createNewDomainButton.click();
  await createTab.domainNameInput.fill(domainName);
  await createTab.nextButton.click();
  await createTab.galFolderNameInput.waitFor();
  await createTab.nextButton.click();
  await clickAndAwaitNotification(page, createTab.createButton, notifications.itemCreated(domainName));
}

function domainsCreateTab(page: Page) {
  const domainNameInput = page.getByRole('textbox', {name: 'Type the name your domain will have', exact: true});
  const galFolderNameInput = page.getByRole('textbox', {name: /^GAL folder name$/i});

  const createButton = page.locator('"Create"').nth(1);
  const nextButton = page.getByRole('button', {name: 'NEXT', exact: true});

  return {
    domainNameInput,
    galFolderNameInput,
    createButton,
    nextButton,
  };
}
