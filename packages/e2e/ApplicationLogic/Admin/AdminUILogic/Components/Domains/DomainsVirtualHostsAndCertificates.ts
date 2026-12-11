import {type Page, expect} from '@playwright/test';

export function domainsVirtualHostsAndCertificates(page: Page) {
  const virtualHosts = page.locator('ds-text:has-text("Virtual Hosts")').nth(3);
  const certificate = page.locator('ds-text:has-text("Certificate")').nth(2);

  const subjectNameLabel = page.locator('[class*="_label_"]:has-text("Subject Name (Canonical Name record - CNAME)")');
  const subjectAltNameLabel = page.locator('[class*="_label_"]:has-text("Subject Alt Name (Fully Qualified Domain Name - FQDN)")');
  const issuerLabel = page.locator('[class*="_label_"]:has-text("Issuer")');
  const validFromLabel = page.locator('[class*="_label_"]:has-text("Valid from (not before)")');
  const validUntilLabel = page.locator('[class*="_label_"]:has-text("Valid until (not after)")');
  const virtualHostNameHeader = page.locator('ds-text:has-text("Virtual Host Name")');
  const virtualHostListItem = (hostName: string) => page.locator(`"${hostName}"`);

  const virtualHostNameInput = page.getByRole('textbox', {name: 'Type a new Virtual Host Name and click on “Add +” to add it to the list'});

  const addVirtualHostButton = page.getByRole('button', {name: 'Add', exact: true});
  const uploadCertificateButton = page.locator('button:has-text("UPLOAD CERTIFICATE")');
  const generateCertificateButton = page.locator('button:has-text("GENERATE CERTIFICATE")');
  const downloadCertificateButton = page.locator('button:has-text("DOWNLOAD")');
  const removeCertificateButton = page.locator('button:has-text("remove")');

  async function checkCertificateLabelsVisible() {
    await expect.soft(subjectNameLabel).toBeVisible();
    await expect.soft(subjectAltNameLabel).toBeVisible();
    await expect.soft(issuerLabel).toBeVisible();
    await expect.soft(validFromLabel).toBeVisible();
    await expect.soft(validUntilLabel).toBeVisible();
  }

  return {
    virtualHosts,
    certificate,
    virtualHostNameHeader,
    virtualHostListItem,
    virtualHostNameInput,
    addVirtualHostButton,
    uploadCertificateButton,
    generateCertificateButton,
    downloadCertificateButton,
    removeCertificateButton,
    checkCertificateLabelsVisible,
  };
}
