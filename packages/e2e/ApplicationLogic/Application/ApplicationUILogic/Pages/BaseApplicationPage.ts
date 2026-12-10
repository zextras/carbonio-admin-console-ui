import { Locator } from "playwright";
import { BasePage } from "../../../BasePage";

export class BaseApplicationPage extends BasePage {
  constructor(page) {
    super(page);
  }

  InheritedFields = {
    SideSecondaryBarLocator: '[data-testid="SideSecondaryBarContainer"]',
    WorkspaceContainerLocator: '[class*="BoardsRouterContainer"], [class*="Container__ContainerEl"]',
    ListContainerLocator: '[class*="List"][orientation="column"]',
    ListItemLocator: '[class*="List"]:has([class^="Avatar"])',
    ContactBubbleLocator: '[class*="ChipContainer"]',
    DropdownItemReactLocator: "_react=[key]",
    NewItemBoardLocator: '[data-testid="NewItemContainer"]',
    NewItemBodyIframeLocator: ".tox-edit-area__iframe",
    NewItemBodyLocator: ".mce-content-body",
    ExpandFoldersLocator: '[data-testid="ExpandMoreIcon"]',
    ChatInfoContainerLocator: '[class*="InfoPanelContainer"]',
    SearchedContactLocator: '[class*="SearchedContact"]',
    ChevronDown: '[data-testid*="ChevronDown"]:not([data-testid*="Placeholder"])',
    ChevronUp: '[data-testid*="ChevronUp"]:not([data-testid*="Placeholder"])',
    ChevronLeft: '[data-testid*="ChevronLeft"]',
    Tooltip: '[data-testid="tooltip"]',
  };

  async DoAnActionIfElementIsHidden(elementToCheck: Locator, action: Function): Promise<void> {
    // workaround for AJAX issue
    const timesToRepeat = 5;
    let counter = 0;
    while (counter < timesToRepeat) {
      try {
        await elementToCheck.waitFor({ timeout: 3000 });
        return;
      } catch (error) {
        await action();
      }
      counter++;
    }
  }

  async DoReloadIfElementIsHidden(elementToCheck: Locator): Promise<void> {
    // workaround for AJAX issue
    const timesToRepeat = 3;
    let counter = 0;
    //const targetTimeInMillis = new Date().getTime() + 10000;
    while (counter < timesToRepeat) {
      try {
        await elementToCheck.waitFor({ timeout: 5000 });
        return;
      } catch (error) {
        await this.page.reload();
      }
      counter++;
    }
  }

  async DoAnActionAfterReloadIfElementIsHidden(elementToCheck: Locator, action: Function): Promise<void> {
    // workaround for AJAX issue
    const timesToRepeat = 3;
    let counter = 0;

    while (counter < timesToRepeat) {
      try {
        await elementToCheck.waitFor({ timeout: 5000 });
        return;
      } catch (error) {
        await this.page.reload();
        await action();
      }
      counter++;
    }
  }
}
