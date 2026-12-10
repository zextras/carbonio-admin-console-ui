import { Locator, Page } from "playwright";
import { BaseAdminPage } from "../../Pages/BaseAdminPage";
import { expect } from "@playwright/test";

export class Features extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    MainContainer: this.page.locator('[class*="DetailViewContainer"]'),
  };

  Toggles = {
    General: {
      CanAccessSettings: this.page.getByRole('switch', {name: "Can access Settings"}),
    },
    SecondFactorAuthentication: {
      OtpManager: this.page.getByRole('switch', {name: "Allow users to configure 2FA"}),
    },
    Mail: {
      MailSignatures: this.page.getByRole('switch', {name: "Mail Signatures"}),
      OutOfOfficeReply: this.page.getByRole('switch', {name: "Out of Office Reply"}),
    },
    Contacts: {
      allowAccess: this.page.getByRole('switch', {name: "Allow access to Contacts"}),
    },
    Calendar: {
      allowAccess: this.page.getByRole('switch', {name: "Allow access to Calendars"}),
    },
    Files: {
      allowAccess: this.page.getByRole('switch', {name: "Allow access to Files"}),
    },
    Tasks: {
      allowAccess: this.page.getByRole('switch', {name: "Allow access to Tasks"}),
    },
  };

  Elements = {
    Title: this.page.getByRole('heading', {name: 'Features', exact: true, level: 2}),
  };

  Buttons = {
    Delete: this.page.getByRole('button', {name: 'DELETE', exact: true}),
    Save: this.page.getByRole('button', {name: 'Save', exact: true}),
  };


  async changeState(toggle: Locator) {
    await toggle.click();
  }

  async checkDefaultToggleStates() {
    await expect.soft(this.Toggles.General.CanAccessSettings).toBeChecked();
    await expect.soft(this.Toggles.SecondFactorAuthentication.OtpManager).toBeChecked();
    await expect.soft(this.Toggles.Mail.MailSignatures).toBeChecked();
    await expect.soft(this.Toggles.Mail.OutOfOfficeReply).toBeChecked();
    await expect.soft(this.Toggles.Contacts.allowAccess).toBeChecked();
    await expect.soft(this.Toggles.Calendar.allowAccess).toBeChecked();
    await expect.soft(this.Toggles.Files.allowAccess).toBeChecked();
    await expect.soft(this.Toggles.Tasks.allowAccess).toBeChecked();
  }

  async changeToggleStates() {
    await this.Toggles.General.CanAccessSettings.click();
    await this.Toggles.SecondFactorAuthentication.OtpManager.click();
    await this.Toggles.Mail.MailSignatures.click();
    await this.Toggles.Mail.OutOfOfficeReply.click();
    await this.Toggles.Contacts.allowAccess.click();
    await this.Toggles.Calendar.allowAccess.click();
    await this.Toggles.Files.allowAccess.click();
    await this.Toggles.Tasks.allowAccess.click();
  }

  async checkToggleStatesAfterChange() {
    await expect.soft(this.Toggles.General.CanAccessSettings).not.toBeChecked();
    await expect.soft(this.Toggles.SecondFactorAuthentication.OtpManager).not.toBeChecked();
    await expect.soft(this.Toggles.Mail.MailSignatures).not.toBeChecked();
    await expect.soft(this.Toggles.Mail.OutOfOfficeReply).not.toBeChecked();
    await expect.soft(this.Toggles.Contacts.allowAccess).not.toBeChecked();
    await expect.soft(this.Toggles.Calendar.allowAccess).not.toBeChecked();
    await expect.soft(this.Toggles.Files.allowAccess).not.toBeChecked();
    await expect.soft(this.Toggles.Tasks.allowAccess).not.toBeChecked();
  }
}
