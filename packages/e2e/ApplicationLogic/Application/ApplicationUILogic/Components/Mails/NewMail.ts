import type {Page} from '@playwright/test';
import {appLocators} from '../../Pages/BaseApplicationPage';

export function newMail(page: Page) {
  const mainContainer = page.locator(appLocators.newItemBoardLocator);

  const sendButton = mainContainer.locator('"Send"');

  const toInput = mainContainer.locator('[name="To"]');
  const subjectInput = mainContainer.locator('[name="Subject"]');
  const richTextBodyInput = page.locator("[data-testid='MailEditorWrapper'] [data-testid='edit-view-editor']");

  async function ClickOnToTexbox() {
    await mainContainer.locator('"To"').click();
  }

  async function fill(to: string, subject: string, body: string) {
    await ClickOnToTexbox();
    await toInput.fill(to);
    await subjectInput.click();
    await subjectInput.fill(subject);
    await mainContainer.locator(`"${subject}"`).waitFor();
    await richTextBodyInput.click();
    await richTextBodyInput.fill(body);
  }

  return {
    sendButton,
    fill,
  };
}
