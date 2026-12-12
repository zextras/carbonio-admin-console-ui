import {expect, type Page} from '@playwright/test';
import {convertLoginToName} from '../../../../../../TestsLogic/uiHelpers/userHelpers';
import {appLocators} from '../../../Pages/BaseApplicationPage';

export function newChatsWscModal(page: Page) {
  const Containers = {
    MainContainer: page.locator(appLocators.modalWindowLocator),
  };

  const createButton = Containers.MainContainer.locator('"Create"');
  const newGroupButton = Containers.MainContainer.locator('button:has-text("New Group")');

  const userListFilterInput = Containers.MainContainer.locator('[name*="Start typing or pick an address"]');
  const groupTitleInput = Containers.MainContainer.locator('[name="Title*"]');
  const groupTopicInput = Containers.MainContainer.locator('[name="Topic"]');

  const checkbox = Containers.MainContainer.locator('[data-testid="icon: Square"]');
  const checkboxByName = (email: string) => Containers.MainContainer.locator(`[data-testid="checkbox-chip-${email}"]`);
  const checkboxByLoginPrefix = (login: string) => {
      const localPart = login.split('@')[0];
      return Containers.MainContainer.locator(`[data-testid^="checkbox-chip-${localPart}"]`);
    };
  // Shown once no more contacts can be added, e.g. after the first one when group chats are disabled.
  const maxMembersReachedMessage = Containers.MainContainer.getByText(
    'You have selected the maximum number of members for a group',
  );
  const addedUser = (userName: string) =>
      Containers.MainContainer
        .locator('[data-testid="chip_input_contact_selector"]')
        .locator(`[data-testid="chip"]:has-text("${userName}")`);

  async function waitForContactAndClick(login: string) {
    const chip = checkboxByLoginPrefix(login).first();
    await chip.waitFor();
    await chip.click();
  }

  async function createChat(participant: string) {
    await userListFilterInput.click();
    await userListFilterInput.pressSequentially(participant);
    await waitForContactAndClick(participant);
    await createButton.click();
  }

  async function expectContactUnchecked(login: string) {
    const chip = checkboxByLoginPrefix(login).first();
    await expect(chip.locator('[data-testid="icon: Square"]')).toBeVisible();
  }

  async function selectTwoContactsFromGalSearch(galSearch: string, participant1: string, participant2: string) {
    // wait until list of contacts is loaded in dialog to make sure that further filtration will work correctly
    await checkbox.first().waitFor();
    await userListFilterInput.click();
    await userListFilterInput.pressSequentially(galSearch);
    await waitForContactAndClick(participant1);
    await waitForContactAndClick(participant2);
  }

  async function createNewGroup(participant1: string, participant2: string, title: string, topic?: string) {
    // wait until list of contacts is loaded in dialog to make sure that further filtration will work correctly
    await checkbox.first().waitFor();
    await userListFilterInput.click();
    await userListFilterInput.pressSequentially(participant1);
    await waitForContactAndClick(participant1);
    await addedUser(convertLoginToName(participant1)).waitFor();
    await userListFilterInput.pressSequentially(participant2);
    await waitForContactAndClick(participant2);
    await addedUser(convertLoginToName(participant2)).waitFor();
    await groupTitleInput.fill(title);
    if (topic) {
      await groupTopicInput.pressSequentially(topic);
    }
    await newGroupButton.click();
  }

  return {
    createButton,
    newGroupButton,
    addedUser,
    maxMembersReachedMessage,
    userListFilterInput,
    checkbox,
    checkboxByName,
    createChat,
    expectContactUnchecked,
    selectTwoContactsFromGalSearch,
    createNewGroup,
  };
}
