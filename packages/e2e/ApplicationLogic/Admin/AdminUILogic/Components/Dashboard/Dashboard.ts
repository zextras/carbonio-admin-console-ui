import {type Locator, type Page, expect} from '@playwright/test';
import {escapeRegExp} from '../../../adminActions';

export function dashboard(page: Page) {
  const welcomeMessage = page.getByText('Carbonio Admin', {exact: true});
  // The title names the domain of the logged-in admin (useDomainInformation in packages/ui-shared).
  const quickAccess = (domain: string) => page.getByText(`Quick Access to ${domain}`, {exact: true});
  const yourNotifications = page.getByText('Your Notifications', {exact: true});
  const serversList = page.getByRole('columnheader', {name: 'Server name', exact: true});

  // Each Quick Access card is a region named by its operation.
  const openButton = (card: string) =>
    page.getByRole('region', {name: card, exact: true}).getByRole('button', {name: 'Open', exact: true});
  const openAccountsButton = openButton('Accounts');
  const openMailingListButton = openButton('Distribution Lists');
  const goToNotificationButton = page.getByRole('button', {name: 'Go to notification', exact: true});
  const goToMailstoresServersListButton = page.getByRole('button', {name: 'Go to mailstores servers list', exact: true});
  // The notification filters are tabs named "<FILTER> (<count>)".
  const filterTab = (filter: string, selected?: boolean) =>
    page.getByRole('tab', {name: new RegExp(String.raw`^${escapeRegExp(filter)} \(\d+\)$`), selected});
  const informationButton = filterTab('INFORMATION');
  const selectedInformationButton = filterTab('INFORMATION', true);
  const warningButton = filterTab('WARNING');
  const selectedWarningButton = filterTab('WARNING', true);
  const errorButton = filterTab('ERROR');
  const selectedErrorButton = filterTab('ERROR', true);
  const allButton = filterTab('ALL');
  const selectedAllButton = filterTab('ALL', true);

  const chevronLeft = page.getByRole('button', {name: 'Expand navigation', exact: true});

  // A Quick Access "Open" does nothing until the console has loaded the admin's domain
  // (openOperationView in apps/admin-ui-dashboard/src/views/dashboard/dashboard-view.tsx returns
  // while its queries are pending). Under load that outlasts the first click: click until the
  // dashboard is left.
  async function openQuickAccess(button: Locator) {
    await expect(async () => {
      if (await button.isVisible()) {
        await button.click({timeout: 2_000});
      }
      await expect(button).not.toBeVisible({timeout: 2_000});
    }, 'The Quick Access button should open its list').toPass({timeout: 20_000});
  }

  return {
    welcomeMessage,
    quickAccess,
    yourNotifications,
    serversList,
    openAccountsButton,
    openMailingListButton,
    goToNotificationButton,
    goToMailstoresServersListButton,
    informationButton,
    selectedInformationButton,
    warningButton,
    selectedWarningButton,
    errorButton,
    selectedErrorButton,
    allButton,
    selectedAllButton,
    chevronLeft,
    openQuickAccess,
  };
}
