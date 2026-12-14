import {type Page} from '@playwright/test';
import {accountDialog} from './DomainsUserNameModal';

// A delegated admin row opens that account's panel.
export function domainsDelegatedAdminsModal(page: Page) {
  const mainContainer = accountDialog(page);

  return {
    mainContainer,
  };
}
