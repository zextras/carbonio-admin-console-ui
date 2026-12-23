import {type Page} from '@playwright/test';
import {accountEditor} from './DomainsUserNameModal';

// A delegated admin row opens that account's editor.
export function domainsDelegatedAdminsModal(page: Page) {
  const mainContainer = accountEditor(page);

  return {
    mainContainer,
  };
}
