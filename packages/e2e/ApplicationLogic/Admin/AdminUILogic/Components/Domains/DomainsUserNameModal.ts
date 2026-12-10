import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DomainsUserNameModal extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    MainContainer: this.page.locator('[class*="ModalOverlayContainer"], [class*="_subOverlayContainer"]'),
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
    Delete: this.Containers.MainContainer.locator('"Delete"'),
    // Formerly "VIEW MAIL". Shown only when the logged-in admin has the adminLoginAs right
    // (admin console account-header-actions.tsx).
    LoginAsUser: this.page.getByRole('button', {name: 'LOGIN AS USER', exact: true}),
    Save: this.Containers.MainContainer.locator('"Save"'),
    CloseModal: this.Containers.MainContainer.locator('[data-testid*="CloseOutline"]'),
  };
};
