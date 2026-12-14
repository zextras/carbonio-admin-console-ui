import type {Page} from '@playwright/test';
import {appLocators} from '../../Pages/BaseApplicationPage';

export function newMail(page: Page) {
  // No accessible name in mails: the composer board has no dialog or region role.
  const mainContainer = page.locator(appLocators.newItemBoardLocator);

  const sendButton = mainContainer.getByRole('button', {name: 'Send', exact: true});

  const toInput = mainContainer.getByRole('textbox', {name: 'To', exact: true});
  const subjectInput = mainContainer.getByRole('textbox', {name: 'Subject', exact: true});
  // No accessible name in mails: the message body editor is a textbox with no name.
  const richTextBodyInput = page.locator("[data-testid='MailEditorWrapper'] [data-testid='edit-view-editor']");

  async function ClickOnToTexbox() {
    await toInput.click();
  }

  async function fill(to: string, subject: string, body: string) {
    await ClickOnToTexbox();
    await toInput.fill(to);
    await subjectInput.click();
    await subjectInput.fill(subject);
    await mainContainer.getByText(subject, {exact: true}).waitFor();
    await richTextBodyInput.click();
    await richTextBodyInput.fill(body);
  }

  // Clicks Send and returns when the mailbox has answered the send request. The app keeps the message about
  // 3 s after the click before it sends it. The copy in Sent, when the preference asks for one, is saved within
  // moments of the answer.
  async function send() {
    const sent = page.waitForResponse((response) => response.url().includes('SendMsgRequest'));
    await sendButton.click();
    await sent;
  }

  return {
    sendButton,
    fill,
    send,
  };
}
