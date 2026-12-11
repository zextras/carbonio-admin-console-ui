import { Page } from 'playwright';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';
import { notifications } from '../../../../Application/appData/appConstants';

// "Create New COS" opens one of two forms (apps/admin-ui-cos/src/views/app-view.tsx): the
// two-step wizard when the new-subscription feature flag is on, the server is Advanced and
// licensed; otherwise the legacy single-page form (create-new-cos-legacy.tsx), as on k3d.
export class NewCOS extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Inputs = {
    сosName: this.page.getByRole('textbox', {name: 'Class of service name', exact: true})
      .or(this.page.getByRole('textbox', {name: 'Cos Name', exact: true})),
    description: this.page.getByRole('textbox', {name: 'Description', exact: true}),
    notes: this.page.getByRole('textbox', {name: 'Notes', exact: true}),
  };

  Buttons = {
    // Only the wizard has it.
    Next: this.page.getByRole('button', {name: /^next$/i}),
    // Accessibility gap: the form's "Create" button has the same name as the header "Create" button, and
    // neither is inside a named landmark (carbonio-admin-console-ui
    // apps/admin-ui-cos/src/views/cos/create-new-cos/parts/step-footer.tsx:33-35). The header one comes first.
    Create: this.page.getByRole('button', {name: 'Create', exact: true}).nth(1),
  };

  async FillAndCreate(cosName: string, description: string, notes: string) {
    await this.Inputs.сosName.fill(cosName);
    await this.Inputs.description.fill(description);
    await this.Inputs.notes.fill(notes);
    if (await this.Buttons.Next.isVisible()) {
      await this.Buttons.Next.click();
    }
    await this.ClickAndAwaitNotification(this.Buttons.Create, notifications.itemCreated(cosName));
  }
}
