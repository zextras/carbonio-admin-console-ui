export const notifications = {
  accountCreated: 'The account has been created successfully',
  accountRemoved: 'The account has been correctly removed.',
  accountRestoreQueued: 'The restore of the account has been added to the operation queue successfully',
  changeSaved: 'The change has been saved successfully',
  changesSavedSucessfully: 'Changes have been saved successfully',
  domainInitializedForDelegation: (domainName: string) =>
    `Domain ${domainName} has been successfully initialized for delegation`,
  editsSaved: 'Edits saved correctly',
  invalidPhoneNumber: 'Phone numbers can contain only digits, spaces and the symbols -+()/,.',
  itemCreated: (itemName: string) => `${itemName} has been created successfully`,
  // Mailing lists and COS deletion put "The" before the name.
  namedItemCreated: (itemName: string) => `The ${itemName} has been created successfully`,
  namedItemDeleted: (itemName: string) => `The ${itemName} has been deleted successfully`,
  quotaExceedsDomainLimit: 'The total quota exceeds the domain limit',
  userPasswordSet: 'User password set successfully',
  userRightDeleted: 'Right for selected user deleted successfully',
} as const;
