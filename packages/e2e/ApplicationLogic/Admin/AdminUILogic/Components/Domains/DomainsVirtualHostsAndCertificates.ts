import {type Page, expect} from '@playwright/test';

export function domainsVirtualHostsAndCertificates(page: Page) {
  const virtualHosts = page.getByRole('heading', {name: 'Virtual Hosts', exact: true});
  const certificate = page.getByRole('heading', {name: 'Certificate', exact: true});

  // Certificate details are read-only labelled values: a group named by the label, whose term is the label.
  const certificateLabel = (name: string) => page.getByRole('group', {name, exact: true}).getByRole('term');
  const subjectNameLabel = certificateLabel('Subject Name (Canonical Name record - CNAME)');
  const subjectAltNameLabel = certificateLabel('Subject Alt Name (Fully Qualified Domain Name - FQDN)');
  const issuerLabel = certificateLabel('Issuer');
  const validFromLabel = certificateLabel('Valid from (not before)');
  const validUntilLabel = certificateLabel('Valid until (not after)');
  const virtualHostNameHeader = page.getByText('Virtual Host Name', {exact: true});
  const virtualHostListItem = (hostName: string) => page.getByText(hostName, {exact: true});

  const virtualHostNameInput = page.getByRole('textbox', {name: 'Type a new Virtual Host Name and click on “Add +” to add it to the list', exact: true});

  const addVirtualHostButton = page.getByRole('button', {name: 'Add', exact: true});
  const uploadCertificateButton = page.getByRole('button', {name: 'UPLOAD CERTIFICATE', exact: true});
  const generateCertificateButton = page.getByRole('button', {name: 'GENERATE CERTIFICATE', exact: true});
  const downloadCertificateButton = page.getByRole('button', {name: 'DOWNLOAD', exact: true});
  const removeCertificateButton = page.getByRole('button', {name: 'remove', exact: true});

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
