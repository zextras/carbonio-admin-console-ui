import {Page} from '@playwright/test';
import { notifications } from '../../../../Application/appData/appConstants';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DomainsCreateTab extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    DropdownContainer: this.page.locator(this.mainLocators.dropdownLocator),
  };

  Textboxes = {
    DomainName: this.page.getByRole('textbox', {name: 'Type the name your domain will have', exact: true}),
    MaxAccounts: this.page.getByRole('spinbutton', {name: 'Max manageable account for the domain (0=unlimited)', exact: true}),
    MaxMailboxQuota: this.page.getByRole('spinbutton', {name: 'Max mailbox quota for the domain (GB) (0=unlimited)', exact: true}),
    Description: this.page.getByRole('textbox', {name: 'Description', exact: true}),
    Notes: this.page.getByRole('textbox', {name: 'Notes', exact: true}),
    GALFolderName: this.page.getByRole('textbox', {name: /^GAL folder name$/i}),
    DatasourceName: this.page.locator('[name="Datasource name"]'),
    NotificationSender: this.page.locator('[name="Notification Sender"]'),
    SendNotificationsTo: this.page.locator('[name="Send notifications to…"]'),
  };

  Buttons = {
    Create: this.page.locator('"Create"').nth(1),
    Cancel: this.page.locator('"Cancel"'),
    Next: this.page.getByRole('button', {name: 'NEXT', exact: true}),
  };

  Dropdowns = {
    MailServer: this.page.locator('[class*="Select__ContainerEl"]'),
    DefaultCOS: this.page.locator('[class*="Select__ContainerEl"]').nth(1),
  };

  Switches = {
    DelegatedAdministration: this.page.getByRole('switch', {name: 'This domain supports delegated administration'}),
  };

  async CreateDomain(domainName: string, maxAccounts?: string, maxMailboxQuota?: string, description?: string, notes?: string) {
    if (domainName) {
      await this.Textboxes.DomainName.clear();
      await this.Textboxes.DomainName.fill(domainName);
    }

    if (maxAccounts) {
      await this.Textboxes.MaxAccounts.clear();
      await this.Textboxes.MaxAccounts.fill(maxAccounts);
    }

    if (maxMailboxQuota) {
      await this.Textboxes.MaxMailboxQuota.clear();
      await this.Textboxes.MaxMailboxQuota.fill(maxMailboxQuota);
    }

    if (description) {
      await this.Textboxes.Description.clear();
      await this.Textboxes.Description.fill(description);
    }

    if (notes) {
      await this.Textboxes.Notes.clear();
      await this.Textboxes.Notes.fill(notes);
    }

    await this.Buttons.Create.click();
    await this.WaitForNotificationWithTextHiding(notifications.itemCreated(domainName));
  }

  async SetMailServer(mailServer: string) {
    await this.Dropdowns.MailServer.click();
    await this.Containers.DropdownContainer.locator(`"${mailServer}"`).click();
  }

  async SetDefaultCOS(cosName: string) {
    await this.Dropdowns.DefaultCOS.click();
    await this.Containers.DropdownContainer.locator(`"${cosName}"`).click();
  }

  async ToggleDelegatedAdministration() {
    await this.Switches.DelegatedAdministration.click();
  }

  async SetNotificationSender(sender: string) {
    await this.Textboxes.NotificationSender.clear();
    await this.Textboxes.NotificationSender.fill(sender);
  }

  async AddNotificationRecipient(recipient: string) {
    await this.Textboxes.SendNotificationsTo.click();
    await this.Textboxes.SendNotificationsTo.fill(recipient);
    await this.page.keyboard.press('Enter');
  }

  async SetGALFolderName(folderName: string) {
    await this.Textboxes.GALFolderName.clear();
    await this.Textboxes.GALFolderName.fill(folderName);
  }

  async SetDatasourceName(datasourceName: string) {
    await this.Textboxes.DatasourceName.clear();
    await this.Textboxes.DatasourceName.fill(datasourceName);
  }
};
