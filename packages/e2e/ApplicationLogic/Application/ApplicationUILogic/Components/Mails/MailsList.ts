import type {Page} from '@playwright/test';

export function mailsList(page: Page) {
  // No accessible name in mails: the message list has no list role or name, and its items no listitem role.
  const mainContainer = page.locator('[data-testid="list-wrapper"]');

  // No accessible name in mails: conversation and message rows have no listitem role or name.
  const letter = mainContainer.locator('[data-testid*="ConversationListItem"], [data-testid*="MessageListItem"]');

  const letterWithSubject = (subject: string) => letter.getByText(subject, {exact: true});
  // Shown in place of the rows once the Sent folder has loaded with no message.
  const emptySentFolder = mainContainer.getByText('You haven’t sent any e-mail yet', {exact: true});

  return {
    letterWithSubject,
    emptySentFolder,
  };
}
