import type {Page} from '@playwright/test';

export function antivirusAntispam(page: Page) {
  const title = page.getByRole('heading', {name: 'Antivirus & Antispam', exact: true, level: 2});

  const dropdownContainer = page.getByRole('listbox');

  const toleranceForSpamDeliveryDropdown = page.getByRole('button', {name: 'Tolerance for Spam Delivery', exact: true});
  const blockedSpamDestinyDropdown = page.getByRole('button', {name: 'Blocked Spam destiny', exact: true});
  const toleranceForSpamBlockingDropdown = page.getByRole('button', {name: 'Tolerance for Spam Blocking', exact: true});
  const definitionUpdateFrequencyUnitDropdown = page.getByRole('button', {name: 'Frequency unit', exact: true});

  const addPrefixToSpamSubjectInput = page.getByRole('textbox', {name: 'Add this prefix to the Spam mail subject', exact: true});
  const definitionMirrorsInput = page.getByRole('textbox', {name: 'Definition Mirrors', exact: true});
  const additionalVirusDefinitionInput = page.getByRole('textbox', {name: 'Additional Virus Definition', exact: true});
  // Tolerates the "Frenquency" typo in carbonio-webui-i18n en.json (mta.definition_update_frequency).
  const definitionUpdateFrequencyInput = page.getByRole('textbox', {name: /^Definition Update Fren?quency$/});

  // Accessibility gap: both "Add" and both "Remove" buttons have the same name and no named section to scope them
  // (carbonio-admin-console-ui apps/admin-ui-mta/src/views/mta/antivirus-and-antispam/sections/antivirus-definitions-section.tsx:137-189).
  const addDefinitionMirrorsButton = page.getByRole('button', {name: 'Add', exact: true}).nth(0);
  const removeDefinitionMirrorsButton = page.getByRole('button', {name: 'Remove', exact: true}).nth(0);
  const addAdditionalVirusDefinitionButton = page.getByRole('button', {name: 'Add', exact: true}).nth(1);
  const removeAdditionalVirusDefinitionButton = page.getByRole('button', {name: 'Remove', exact: true}).nth(1);
  const saveButton = page.getByRole('button', {name: 'Save', exact: true});

  // Accessibility gap: the two tables have no accessible name
  // (carbonio-admin-console-ui apps/admin-ui-mta/src/views/mta/antivirus-and-antispam/sections/antivirus-definitions-section.tsx:214,229).
  const antivirusMirrorsTable = page.getByRole('table').nth(0);
  const additionalVirusDefinitionTable = page.getByRole('table').nth(1);

  return {
    title,
    dropdownContainer,
    toleranceForSpamDeliveryDropdown,
    blockedSpamDestinyDropdown,
    toleranceForSpamBlockingDropdown,
    definitionUpdateFrequencyUnitDropdown,
    addPrefixToSpamSubjectInput,
    definitionMirrorsInput,
    additionalVirusDefinitionInput,
    definitionUpdateFrequencyInput,
    addDefinitionMirrorsButton,
    removeDefinitionMirrorsButton,
    addAdditionalVirusDefinitionButton,
    removeAdditionalVirusDefinitionButton,
    saveButton,
    antivirusMirrorsTable,
    additionalVirusDefinitionTable,
  };
}
