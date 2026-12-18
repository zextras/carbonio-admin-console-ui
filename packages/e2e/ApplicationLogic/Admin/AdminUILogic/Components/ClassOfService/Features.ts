import {type Page, expect} from '@playwright/test';

// The COS attribute behind each switch (admin console apps/admin-ui-cos/src/views/cos/features/sections).
// A switch is on only when its attribute is TRUE; a missing attribute shows the switch off
// (apps/admin-ui-cos/src/views/cos/cos-features/features-form.tsx, COS_FEATURE_DEFAULTS).
const FEATURE_SWITCHES = {
  zimbraFeatureOptionsEnabled: 'Can access Settings',
  carbonioFeatureOTPMgmtEnabled: 'Allow users to configure 2FA',
  zimbraFeatureSignaturesEnabled: 'Mail Signatures',
  zimbraFeatureOutOfOfficeReplyEnabled: 'Out of Office Reply',
  zimbraFeatureContactsEnabled: 'Allow access to Contacts',
  zimbraFeatureCalendarEnabled: 'Allow access to Calendars',
  carbonioFeatureTasksEnabled: 'Allow access to Tasks',
} as const;

type FeatureAttribute = keyof typeof FEATURE_SWITCHES;

export const featureSwitchAttributes = Object.keys(FEATURE_SWITCHES) as Array<FeatureAttribute>;

export function features(page: Page) {
  // Shown only for a workspace-edition COS (admin console
  // apps/admin-ui-cos/src/views/cos/features/sections/files-tasks-section.tsx); a COS created without an
  // edition is a mail-edition COS.
  const filesAllowAccessSwitch = page.getByRole('switch', {name: 'Allow access to Files', exact: true});

  const title = page.getByRole('heading', {name: 'Features', exact: true, level: 2});

  const saveButton = page.getByRole('button', {name: 'Save', exact: true});

  function featureSwitch(attribute: FeatureAttribute) {
    return page.getByRole('switch', {name: FEATURE_SWITCHES[attribute], exact: true});
  }

  async function expectSwitch(attribute: FeatureAttribute, on: boolean) {
    const message = `"${FEATURE_SWITCHES[attribute]}" should be ${on ? 'on' : 'off'} (${attribute})`;
    if (on) {
      await expect.soft(featureSwitch(attribute), message).toBeChecked();
    } else {
      await expect.soft(featureSwitch(attribute), message).not.toBeChecked();
    }
  }

  // For a mail-edition COS: the switches show the COS attributes, and the Files switch is not offered.
  async function checkToggleStates(cosAttrs: Record<string, string>) {
    for (const attribute of featureSwitchAttributes) {
      await expectSwitch(attribute, cosAttrs[attribute] === 'TRUE');
    }
    await expect.soft(filesAllowAccessSwitch, 'A mail-edition COS should not offer Files').toHaveCount(0);
  }

  async function changeToggleStates() {
    for (const attribute of featureSwitchAttributes) {
      await featureSwitch(attribute).click();
    }
  }

  // Every switch shows the opposite of the COS attributes it was opened with.
  async function checkToggleStatesAfterChange(initialCosAttrs: Record<string, string>) {
    for (const attribute of featureSwitchAttributes) {
      await expectSwitch(attribute, initialCosAttrs[attribute] !== 'TRUE');
    }
  }

  return {
    title,
    saveButton,
    checkToggleStates,
    changeToggleStates,
    checkToggleStatesAfterChange,
  };
}
