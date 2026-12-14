import {expect, type Page} from '@playwright/test';
import {convertLoginToName} from '../../../../../../TestsLogic/uiHelpers/userHelpers';
import {appLocators} from '../../../Pages/BaseApplicationPage';

export function newChatsWscModal(page: Page) {
  // No accessible name in chats: the New Chat panel has no dialog role or name.
  const Containers = {
    MainContainer: page.locator(appLocators.modalWindowLocator),
  };

  const createButton = Containers.MainContainer.getByRole('button', {name: 'Create', exact: true});
  // Not on the current New Chat panel (a group is made by picking more than two addresses); kept for
  // the group tests.
  const newGroupButton = Containers.MainContainer.getByRole('button', {name: 'New Group', exact: true});

  const userListFilterInput = Containers.MainContainer.getByRole('textbox', {name: /^Start typing or pick an address/});
  const groupTitleInput = Containers.MainContainer.getByRole('textbox', {name: /^Title/});
  const groupTopicInput = Containers.MainContainer.getByRole('textbox', {name: 'Topic', exact: true});

  // No accessible name in chats: the contact rows are not checkboxes; their state is only the square icon.
  const checkbox = Containers.MainContainer.getByTestId('icon: Square');
  const checkboxByName = (email: string) => Containers.MainContainer.getByTestId(`checkbox-chip-${email}`);
  // No accessible name in chats: the contact rows have no role; the first match is the contact itself.
  const checkboxByLoginPrefix = (login: string) => {
      const localPart = login.split('@')[0];
      return Containers.MainContainer.locator(`[data-testid^="checkbox-chip-${localPart}"]`);
    };
  // Shown once no more contacts can be added, e.g. after the first one when group chats are disabled.
  const maxMembersReachedMessage = Containers.MainContainer.getByText(
    'You have selected the maximum number of members for a group',
  );
  // No accessible name in chats: the selected-contact chips have no role or name.
  const addedUser = (userName: string) =>
      Containers.MainContainer
        .locator('[data-testid="chip_input_contact_selector"]')
        .locator('[data-testid="chip"]')
          .filter({hasText: userName});

  async function waitForContactAndClick(login: string) {
    // No accessible name in chats: contact rows have no role; the first prefix match is the contact.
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
    // No accessible name in chats: contact rows have no role; the first prefix match is the contact.
    const chip = checkboxByLoginPrefix(login).first();
    await expect(chip.locator('[data-testid="icon: Square"]')).toBeVisible();
  }

  async function selectTwoContactsFromGalSearch(galSearch: string, participant1: string, participant2: string) {
    // wait until list of contacts is loaded in dialog to make sure that further filtration will work correctly
    // No accessible name in chats: contact rows have no role; any row's square icon shows the list has loaded.
    await checkbox.first().waitFor();
    await userListFilterInput.click();
    await userListFilterInput.pressSequentially(galSearch);
    await waitForContactAndClick(participant1);
    await waitForContactAndClick(participant2);
  }

  async function createNewGroup(participant1: string, participant2: string, title: string, topic?: string) {
    // wait until list of contacts is loaded in dialog to make sure that further filtration will work correctly
    // No accessible name in chats: contact rows have no role; any row's square icon shows the list has loaded.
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

  // No accessible name in chats: contact rows have no role; any row's square icon shows the list has loaded.
  const anyContact = checkbox.first();

  return {
    createButton,
    anyContact,
    newGroupButton,
    addedUser,
    maxMembersReachedMessage,
    userListFilterInput,
    checkboxByName,
    createChat,
    expectContactUnchecked,
    selectTwoContactsFromGalSearch,
    createNewGroup,
  };
}
