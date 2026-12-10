import { Page, expect, Locator } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class DomainsVirtualHostsAndCertificates extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Titles = {
    VirtualHosts: this.page.locator('ds-text:has-text("Virtual Hosts")').nth(3),
    Certificate: this.page.locator('ds-text:has-text("Certificate")').nth(2),
  };

  Elements = {
    SubjectNameLabel: this.page.locator('[class*="_label_"]:has-text("Subject Name (Canonical Name record - CNAME)")'),
    SubjectAltNameLabel: this.page.locator('[class*="_label_"]:has-text("Subject Alt Name (Fully Qualified Domain Name - FQDN)")'),
    IssuerLabel: this.page.locator('[class*="_label_"]:has-text("Issuer")'),
    ValidFromLabel: this.page.locator('[class*="_label_"]:has-text("Valid from (not before)")'),
    ValidUntilLabel: this.page.locator('[class*="_label_"]:has-text("Valid until (not after)")'),
    VirtualHostNameHeader: this.page.locator('ds-text:has-text("Virtual Host Name")'),
    VirtualHostListItem: (hostName: string) => this.page.locator(`"${hostName}"`),
  };

  Inputs = {
    VirtualHostName: this.page.getByRole('textbox', {name: 'Type a new Virtual Host Name and click on “Add +” to add it to the list'}),
  };

  Buttons = {
    AddVirtualHost: this.page.getByRole('button', {name: 'Add', exact: true}),
    UploadCertificate: this.page.locator('button:has-text("UPLOAD CERTIFICATE")'),
    GenerateCertificate: this.page.locator('button:has-text("GENERATE CERTIFICATE")'),
    DownloadCertificate: this.page.locator('button:has-text("DOWNLOAD")'),
    RemoveCertificate: this.page.locator('button:has-text("remove")'),
  };

  async checkCertificateLabelsVisible() {
    await expect.soft(this.Elements.SubjectNameLabel).toBeVisible();
    await expect.soft(this.Elements.SubjectAltNameLabel).toBeVisible();
    await expect.soft(this.Elements.IssuerLabel).toBeVisible();
    await expect.soft(this.Elements.ValidFromLabel).toBeVisible();
    await expect.soft(this.Elements.ValidUntilLabel).toBeVisible();
  }
}