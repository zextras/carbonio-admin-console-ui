import { Page } from 'playwright';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class NewCOS extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Inputs = {
    сosName: this.page.getByRole('textbox', {name: 'Class of service name', exact: true}),
    description: this.page.getByRole('textbox', {name: 'Description', exact: true}),
    notes: this.page.getByRole('textbox', {name: 'Notes', exact: true}),
  };

  Buttons = {
    Next: this.page.getByRole('button', {name: /^next$/i}),
    // Accessibility gap: the wizard's "Create" button has the same name as the header "Create" button, and
    // neither is inside a named landmark (carbonio-admin-console-ui
    // apps/admin-ui-cos/src/views/cos/create-new-cos/parts/step-footer.tsx:33-35).
    Create: this.page.getByRole('button', {name: 'Create', exact: true}).nth(1),
  };
}
