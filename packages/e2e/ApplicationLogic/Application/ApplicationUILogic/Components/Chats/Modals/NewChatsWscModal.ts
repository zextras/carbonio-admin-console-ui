import {expect, Page} from '@playwright/test';
import {ModalWindowBase} from '../../ModalWindows/ModalWindowBase';
import { convertLoginToName } from '../../../../../../TestsLogic/uiHelpers/userHelpers';

export class NewChatsWscModal extends ModalWindowBase {
  constructor(page: Page) {
    super(page);
  };

  Buttons = {
    Create: this.Containers.MainContainer.locator('"Create"'),
    NewGroup: this.Containers.MainContainer.locator('button:has-text("New Group")'),
  };

  Textboxes = {
    UserListFilter: this.Containers.MainContainer.locator('[name*="Start typing or pick an address"]'),
    GroupTitle: this.Containers.MainContainer.locator('[name="Title*"]'),
    GroupTopic: this.Containers.MainContainer.locator('[name="Topic"]'),
  };

  Elements = {
    ListOfContact: this.Containers.MainContainer.locator('[data-testid="list_contacts"]'),
    Checkbox: this.Containers.MainContainer.locator('[data-testid="icon: Square"]'),
    CheckboxByName: (email) => this.Containers.MainContainer.locator(`[data-testid="checkbox-chip-${email}"]`),
    CheckboxByLoginPrefix: (login: string) => {
      const localPart = login.split('@')[0];
      return this.Containers.MainContainer.locator(`[data-testid^="checkbox-chip-${localPart}"]`);
    },
    NewGroupModalTitle: this.Containers.MainContainer.locator('div > [data-component="Text"]:text-is("New Group")'),
    AddedUser: (userName: string) => this.Containers.MainContainer.locator('[data-testid="chip_input_contact_selector"]').locator(`[data-testid="chip"]:has-text("${userName}")`),
  };

  async SelectFirstUncheckedUser() {
    await this.Elements.Checkbox.locator('nth=0').click();
  }

  async waitForContactAndClick(login: string) {
    const chip = this.Elements.CheckboxByLoginPrefix(login).first();
    await chip.waitFor();
    await chip.click();
  }

  async CreateChat(participant: string) {
    await this.Textboxes.UserListFilter.click();
    await this.Textboxes.UserListFilter.pressSequentially(participant);
    await this.waitForContactAndClick(participant);
    await this.Buttons.Create.click();
  }

  async ExpectContactUnchecked(login: string) {
    const chip = this.Elements.CheckboxByLoginPrefix(login).first();
    await expect(chip.locator('[data-testid="icon: Square"]')).toBeVisible();
  }

  async selectTwoContactsFromGalSearch(galSearch: string, participant1: string, participant2: string) {
    await this.Elements.Checkbox.first().waitFor();//wait until list of contacts is loaded in dialog to make sure that further filtration will work correctly
    await this.Textboxes.UserListFilter.click();
    await this.Textboxes.UserListFilter.pressSequentially(galSearch);
    await this.waitForContactAndClick(participant1);
    await this.waitForContactAndClick(participant2);
  }

  async CreateNewGroup(participant1: string, participant2: string, title: string, topic?: string) {
    await this.Elements.Checkbox.first().waitFor();//wait until list of contacts is loaded in dialog to make sure that further filtration will work correctly
    await this.Textboxes.UserListFilter.click();
    await this.Textboxes.UserListFilter.pressSequentially(participant1);
    await this.waitForContactAndClick(participant1);
    await this.Elements.AddedUser(convertLoginToName(participant1)).waitFor();
    await this.Textboxes.UserListFilter.pressSequentially(participant2);
    await this.waitForContactAndClick(participant2);
    await this.Elements.AddedUser(convertLoginToName(participant2)).waitFor();
    await this.Textboxes.GroupTitle.fill(title);
    if (topic) {
      await this.Textboxes.GroupTopic.pressSequentially(topic);
    }
    await this.Buttons.NewGroup.click();
  }
};
