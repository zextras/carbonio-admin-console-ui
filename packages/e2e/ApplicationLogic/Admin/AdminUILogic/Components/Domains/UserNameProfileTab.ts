import {type Page} from '@playwright/test';

export function userNameProfileTab(page: Page) {
  const phone = page.locator('[name="telephoneNumber"]');
  const mobile = page.locator('[name="mobile"]');
  const company = page.locator('[name="company"]');
  const jobTitle = page.locator('[name="title"]');
  const country = page.locator('[name="co"]');
  const city = page.locator('[name="l"]');
  const address = page.locator('[name="street"]');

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
