export const notifications = {
  accountCreated: 'The account has been created successfully',
  accountRemoved: 'The account has been correctly removed',
  accountRestoreQueued: 'The restore of the account has been added to the operation queue successfully',
  changeSaved: 'The change has been saved successfully',
  changesSavedSucessfully: 'Changes have been saved successfully',
  domainInitializedForDelegation: (domainName: string) =>
    `Domain ${domainName} has been successfully initialized for delegation`,
  editsSaved: 'Edits saved correctly',
  itemCreated: (itemName: string) => `${itemName} has been created successfully`,
  itemDeleted: (itemName: string) => `${itemName} has been deleted successfully`,
  messageSent: 'Message sent',
  sendingMessage: 'Sending your message',
  userPasswordSet: 'User password set successfully',
  userRightDeleted: 'Right for selected user deleted successfully',
} as const;
