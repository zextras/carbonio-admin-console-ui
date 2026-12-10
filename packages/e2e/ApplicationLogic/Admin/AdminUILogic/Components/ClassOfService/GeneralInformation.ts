import { Page } from 'playwright';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';
import { notifications } from '../../../../Application/appData/appConstants';

export class GeneralInformation extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.getByRole('heading', {name: 'General Information', exact: true, level: 2}),
    Name: this.page.getByRole('textbox', {name: 'Name', exact: true}),
    // Accessibility gap: for the default COS the name is a read-only LabeledValue whose label is not associated
    // with its value, and the breadcrumb shows the same text first, so the value is the last match
    // (carbonio-admin-console-ui apps/admin-ui-cos/src/views/cos/general-information/cos-info-fields.tsx:81,
    // packages/ui-components/src/components/inputs/labeled-value.tsx).
    NameValueDefault: this.page.getByText('default', {exact: true}).last(),
    Description: this.page.getByRole('textbox', {name: 'Description', exact: true}),
    Notes: this.page.getByRole('textbox', {name: 'Notes', exact: true}),
  };

  Buttons = {
    Delete: this.page.getByRole('button', {name: 'DELETE', exact: true}),
    Save: this.page.getByRole('button', {name: 'Save', exact: true}),
  };

  async editCos(name: string, description: string, notes: string) {
    await this.Elements.Name.fill(name);
    await this.Elements.Description.fill(description);
    await this.Elements.Notes.fill(notes);
    await this.Buttons.Save.click();
    await this.WaitForNotificationWithTextHiding(notifications.changesSavedSucessfully);
  }
}
