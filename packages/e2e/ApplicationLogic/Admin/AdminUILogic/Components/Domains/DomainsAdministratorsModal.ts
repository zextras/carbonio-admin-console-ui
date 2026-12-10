import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DomainsAdministratorsModal extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    MainContainer: this.page.locator('[class*="overlayContainer"]'),
  };

  Tabs = {
    General: this.Containers.MainContainer.locator('"GENERAL"'),
    Profile: this.Containers.MainContainer.locator('"PROFILE"'),
    Configuration: this.Containers.MainContainer.locator('"CONFIGURATION"'),
    UserPreferences: this.Containers.MainContainer.locator('"USER PREFERENCES"'),
    Security: this.Containers.MainContainer.locator('"SECURITY"'),
    Administration: this.Containers.MainContainer.locator('"ADMINISTRATION"'),
    Delegates: this.Containers.MainContainer.locator('"DELEGATES"'),
  };

  Buttons = {
    Close: this.Containers.MainContainer.locator('[data-testid*="CloseOutline"]'),
  };
};
