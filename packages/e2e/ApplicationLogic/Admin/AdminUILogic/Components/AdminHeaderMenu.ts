import {Page} from '@playwright/test';
import {BaseAdminPage} from '../Pages/BaseAdminPage';

export class AdminHeaderMenu extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    Banner: this.page.getByRole('banner'),
    CreateMenu: this.page.getByRole('menu', {name: 'Create', exact: true}),
    AccountMenu: this.page.getByRole('menu', {name: 'Account menu', exact: true}),
  };

  Buttons = {
    // Scoped to the banner: the COS wizard also has a "Create" button.
    AccountMenu: this.Containers.Banner.getByRole('button', {name: 'Account menu', exact: true}),
    Create: this.Containers.Banner.getByRole('button', {name: 'Create', exact: true}),
  };

  AccountMenu = {
    Logout: this.Containers.AccountMenu.getByRole('menuitem', {name: 'Logout', exact: true}),
  };

  CreateMenu = {
    NewDomain: this.Containers.CreateMenu.getByRole('menuitem', {name: 'Create New Domain', exact: true}),
    NewCOS: this.Containers.CreateMenu.getByRole('menuitem', {name: 'Create New COS', exact: true}),
  };
};
