import {type Page} from '@playwright/test';
import {accountEditor} from './DomainsUserNameModal';

export function userNameProfileTab(page: Page) {
  const editor = accountEditor(page);
  const phone = editor.getByRole('textbox', {name: 'Phone', exact: true});
  const mobile = editor.getByRole('textbox', {name: 'Mobile', exact: true});
  const company = editor.getByRole('textbox', {name: 'Company', exact: true});
  const jobTitle = editor.getByRole('textbox', {name: 'Job Title', exact: true});
  const country = editor.getByRole('textbox', {name: 'Country', exact: true});
  const city = editor.getByRole('textbox', {name: 'City', exact: true});
  const address = editor.getByRole('textbox', {name: 'Address', exact: true});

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
