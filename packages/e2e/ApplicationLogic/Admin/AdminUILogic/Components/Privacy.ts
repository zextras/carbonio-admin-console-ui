import { BaseAdminPage } from "../Pages/BaseAdminPage";
import { Page } from "@playwright/test";

export class Privacy extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.getByRole('heading', {name: 'Privacy', exact: true, level: 2}),
  };

  Buttons = {
    Save: this.page.getByRole('button', {name: 'Save', exact: true}),
    Cancel: this.page.getByRole('button', {name: 'Cancel', exact: true}),
  };

  // A switch matches only while it is in the given state, so the spec can wait for that state.
  ToggleButtons = {
    Enabled: (toggleName: string) => this.page.getByRole('switch', {name: toggleName, exact: true, checked: true}),
    Disabled: (toggleName: string) => this.page.getByRole('switch', {name: toggleName, exact: true, checked: false}),
  };
}
