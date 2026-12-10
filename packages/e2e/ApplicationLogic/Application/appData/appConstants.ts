export const fonts = {
  arialBlack: "Arial Black",
  bookAntiqua: "Book Antiqua",
};

export const sizes = {
  pt13: "13pt",
  pt14: "14pt",
};

export const sendTime = {
  noneApi: "0",
  defaultApi: "3",
};

export const conversationOrdering = {
  fromNewToOld: "From new to old",
  fromOldToNew: "From old to new",
};

export const displayNotificationsForMessages = {
  arrivedInInbox: "Display notifications for new messages that arrive in inbox",
  arrivedInAnyFolder: "Display notifications for new messages that arrive in any folder",
};

export const readReceipt = {
  neverSend: "Never send a read receipt",
  alwaysSend: "Always send a read receipt",
  askMe: "Ask me",
};

export const messagesFromMe = {
  toPlaceInInbox: "Place in inbox",
  toPlaceInInboxIfInToOrCc: "Place in inbox if I'm in To: or Cc:",
  discardAutomatically: "Discard message automatically",
};

export const mediaGallery = {
  noImages: "No images in this list",
  noVideos: "No videos in this list",
  noDocuments: "No documents in this list",
};

export const customTagColor = {
  hex: "#FF5733",
  rgb: "rgb(255, 87, 51)",
};

export const notifications = {
  appointmentToTrash: "Appointment moved to trash",
  appointmentSent: "Appointment invitation sent",
  proposalSent: "Your proposal has been sent to the organizer",
  itemToTrash: "Item moved to trash",
  certiificateUploaded: "Certificate is uploaded",
  passwordCorrect: "Password is correct",
  changeSaved: "The change has been saved successfully",
  changesSavedSucessfully: "Changes have been saved successfully",
  changesSaved: "Changes saved",
  itemUpdated: (itemName: string) => `${itemName} has been updated successfully`,
  itemCreated: (itemName: string) => `${itemName} has been created successfully`,
  itemDeleted: (itemName: string) => `${itemName} has been deleted successfully`,
  historycleared: "History cleared successfully!",
  folderShared: "Folder shared",
  shareRequestAccepted: "You have accepted the share request",
  sendingMessage: "Sending your message",
  messageSent: "Message sent",
  attachmentAttached: "Attachments added successfully",
  calendarCreated: "New calendar created",
  publicLinkGenerated: "New Public download link generated",
  newContactCreated: "New contact created",
  addressBookShared: "Address book shared",
  editsSaved: "Edits saved correctly",
  addressBookEdited: "Address book edited successfully",
  settingsSaved: "Settings saved",
  domainInitializedForDelegation: (domainName: string) => `Domain ${domainName} has been successfully initialized for delegation`,
  userRightDeleted: "Right for selected user deleted successfully",
  markedAsSpam: "You’ve marked this e-mail as Spam",
  markedAsNotSpam: "You’ve marked this e-mail as Not Spam",
  userPasswordSet: "User password set successfully",
  tagApplied: (tagName: string) => `\\"${tagName}\\" tag applied`,
  virtualRoomDeleted: "Virtual Room deleted successfully",
  accepted: "You’ve replied as Accepted",
  replied: "You’ve replied as",
  accountCreated: "The account has been created successfully",
  accountRemoved: "The account has beed correctly removed",
  accountRestored: "The account has beed correctly restored",
  acceptedTime: "You accepted the proposed time",
  conversationMoved: "Conversation successfully moved",
  archiveImported: (archiveName: string) => `${archiveName} imported successfully`,
  attachmentDeleted: "Attachment deleted",
  unsupportedArchiveFormat:"Unsupported file format. Please select a .zip, .tgz or .mbox archive",
  notificationsMuted: "Notifications muted for this chat",
  notificationActivated: "Notifications activated for this chat",
};

