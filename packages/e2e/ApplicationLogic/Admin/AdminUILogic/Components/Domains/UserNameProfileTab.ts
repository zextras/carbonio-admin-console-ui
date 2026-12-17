import {type Page} from '@playwright/test';
import {accountDialog} from './DomainsUserNameModal';

export function userNameProfileTab(page: Page) {
  const dialog = accountDialog(page);
  const phone = dialog.getByRole('textbox', {name: 'Phone', exact: true});
  const mobile = dialog.getByRole('textbox', {name: 'Mobile', exact: true});
  const company = dialog.getByRole('textbox', {name: 'Company', exact: true});
  const jobTitle = dialog.getByRole('textbox', {name: 'Job Title', exact: true});
  const country = dialog.getByRole('textbox', {name: 'Country', exact: true});
  const city = dialog.getByRole('textbox', {name: 'City', exact: true});
  const address = dialog.getByRole('textbox', {name: 'Address', exact: true});

  return {
    phone,
    mobile,
    company,
    jobTitle,
    country,
    city,
    address,
  };
}
