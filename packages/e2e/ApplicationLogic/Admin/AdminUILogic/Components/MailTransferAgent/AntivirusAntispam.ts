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
  // The translation the console loads spells it "Frenquency".
  const definitionUpdateFrequencyInput = page.getByRole('textbox', {name: 'Definition Update Frenquency', exact: true});

  // Each definition row is a group named after its input, holding its own "Add" and "Remove" buttons.
  const mirrorsRow = page.getByRole('group', {name: 'Definition Mirrors', exact: true});
  const additionalDefinitionRow = page.getByRole('group', {name: 'Additional Virus Definition', exact: true});
  const addDefinitionMirrorsButton = mirrorsRow.getByRole('button', {name: 'Add', exact: true});
  const removeDefinitionMirrorsButton = mirrorsRow.getByRole('button', {name: 'Remove', exact: true});
  const addAdditionalVirusDefinitionButton = additionalDefinitionRow.getByRole('button', {name: 'Add', exact: true});
  const removeAdditionalVirusDefinitionButton = additionalDefinitionRow.getByRole('button', {name: 'Remove', exact: true});
  const saveButton = page.getByRole('button', {name: 'Save', exact: true});

  const antivirusMirrorsTable = page.getByRole('table', {name: 'Definition Mirrors', exact: true});
  const additionalVirusDefinitionTable = page.getByRole('table', {name: 'Additional Virus Definition', exact: true});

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
