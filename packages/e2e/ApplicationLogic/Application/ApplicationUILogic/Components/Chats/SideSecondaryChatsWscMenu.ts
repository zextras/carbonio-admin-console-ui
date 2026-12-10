import {BaseApplicationPage} from '../../Pages/BaseApplicationPage';

export class SideSecondaryChatsWscMenu extends BaseApplicationPage {
  constructor(page) {
    super(page);
  }

Containers = {
    MainContainer: this.page.locator('[data-testid="SideSecondaryBarContainer"]'),
    FilteredUsersContainer: this.page.locator('[data-testid="filtered_gal"]'),
  };

Elements = {
    ConversationItem: this.Containers.MainContainer.locator('[data-testid="list-item"]'),
  };

  ConversationByTitle(title: string) {
    return this.Containers.MainContainer
      .locator('[data-testid="list-item"]')
      .getByText(title, {exact: true});
  }

ConversationItemDetails = {
    BellOffIcon: this.Elements.ConversationItem.locator('[data-testid*="BellOff"]'),
  };

Buttons = {
    YourVirtualsRoom: this.Containers.MainContainer.locator('"Your virtual rooms"'),
  };  

Textboxes = {
    FilterChatsList: this.Containers.MainContainer.locator('input[placeholder="Type to filter list"]'),
  };

Icons = {
    UnreadIconByTitle: (groupTitle, count) => this.Containers.MainContainer
      .locator('[data-testid="list-item"]')
      .getByText(groupTitle)
      .getByText(String(count), {exact: true}),
  }; 

  async SelectConversationFromList(conversationTitle: string) {
    await this.openConversation(conversationTitle);
  }

  async openConversation(conversationTitle: string) {
    const conversation = this.ConversationByTitle(conversationTitle).last();
    await conversation.waitFor({state: 'visible'});
    await conversation.click();
  }
}