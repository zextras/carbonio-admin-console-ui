import {BaseApplicationPage} from '../Pages/BaseApplicationPage';

export class HeaderMenu extends BaseApplicationPage {
  constructor(page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator('[data-testid="MainHeaderContainer"]'),
    DropdownContainer: this.page.locator(this.mainLocators.dropdownLocator),
  };

  Buttons = {
    UserMenu: this.Containers.MainContainer.locator('[data-testid*="PersonOutline"]'),
    NewItemMenu: this.Containers.MainContainer.locator('button[data-testid="NewItemButton"] + button'),
    NewItem: this.Containers.MainContainer.locator('button[data-testid="NewItemButton"]'),
    Search: this.Containers.MainContainer.locator('[data-testid="icon: Search"]'),
    HeaderOptionsMenu: this.Containers.MainContainer.locator('[data-testid="HeaderModuleSelector"]'),
    ClearOneSearchingElement: this.Containers.MainContainer.locator('[data-testid="icon: Close"]'),

  };

  HeaderOptionsMenu = {
    Calendars: this.Containers.DropdownContainer.locator('"Calendars"'),
    Mails: this.Containers.DropdownContainer.locator('"Mails"'),
    Contacts: this.Containers.DropdownContainer.locator('"Contacts"'),
    Files: this.Containers.DropdownContainer.locator('"Files"'),
  };

  UserMenu = {
    Feedback: this.Containers.DropdownContainer.locator('"Feedback"'),
    UpdateView: this.Containers.DropdownContainer.locator('"Update view"'),
    Documentation: this.Containers.DropdownContainer.locator('"Documentation"'),
    Logout: this.Containers.DropdownContainer.locator('"Logout"'),
  };

  NewItemMenu = {
    NewEmail: this.Containers.DropdownContainer.locator('"New E-mail"'),
    NewAppointment: this.Containers.DropdownContainer.locator('"New appointment"'),
    NewContact: this.Containers.DropdownContainer.locator('"New contact"'),
    NewContactGroup: this.Containers.DropdownContainer.locator('"New contact group"'),
    Upload: this.Containers.DropdownContainer.locator('"Upload"'),
    NewFolder: this.Containers.DropdownContainer.locator(`:nth-match(:text('New Folder'), 1)`),
    NewDocument: this.Containers.DropdownContainer.locator('"New document"'),
    NewSpreadsheet: this.Containers.DropdownContainer.locator('"New spreadsheet"'),
    NewPresentation: this.Containers.DropdownContainer.locator('"New presentation"'),
    NewTask: this.Containers.DropdownContainer.locator('"New Task"'),
    CreateChat: this.Containers.DropdownContainer.locator('"Create Chat"'),
    CreateWscChat: this.Containers.DropdownContainer.locator('"New Chat"'),
    CreateVirtualRoom: this.Containers.DropdownContainer.locator('"New Virtual Room"'),
    CreateGroup: this.Containers.DropdownContainer.locator('"Create Group"'),
    CreateSpace: this.Containers.DropdownContainer.locator('"Create Space"'),
    OpenDocumentOdt: this.page.locator('[data-testid="dropdown-popper-list"]').getByText('OpenDocument (.odt)', {exact: true}),
    OpenDocumentOds: this.page.locator('[data-testid="dropdown-popper-list"]').getByText('OpenDocument (.ods)', {exact: true}),
    OpenDocumentOdp: this.page.locator('[data-testid="dropdown-popper-list"]').getByText('OpenDocument (.odp)', {exact: true}),
    MicrosoftWordDocx: this.page.locator('[data-testid="dropdown-popper-list"]').getByText('Microsoft Word (.docx)', {exact: true}),
    MicrosoftExcelXlsx: this.page.locator('[data-testid="dropdown-popper-list"]').getByText('Microsoft Excel (.xlsx)', {exact: true}),
    MicrosoftPowerPointPptx: this.page.locator('[data-testid="dropdown-popper-list"]').getByText('Microsoft PowerPoint (.pptx)', {exact: true}),
  };

  Logos = {
    MainLogo: this.Containers.MainContainer.locator('[data-testid="HeaderMainLogoContainer"]'),
  };

  TextBoxes = {
    Search: this.Containers.MainContainer.locator('[name*="Search in"]'),
  };

  NewItemChevrons = {
    ChevronDown: this.Buttons.NewItem.locator('+ button:has([data-testid*="ChevronDown"])'),
    ChevronUp: this.Buttons.NewItem.locator('+ button:has([data-testid*="ChevronUp"])'),
    SearchAndSettingsChevronDown: this.Containers.MainContainer.locator('[data-testid*="NewItemButton"]').locator(`${this.InheritedFields.ChevronDown}`),
    SearchAndSettingsChevronUp: this.Containers.MainContainer.locator('[data-testid*="NewItemButton"]').locator(`${this.InheritedFields.ChevronUp}`),
  };

  HeaderOptionsMenuChevrons = {
    HeaderOptionsMenuChevronUp: this.Buttons.HeaderOptionsMenu.locator(`${this.InheritedFields.ChevronUp}`),
    HeaderOptionsMenuChevronDown: this.Buttons.HeaderOptionsMenu.locator(`${this.InheritedFields.ChevronDown}`),
  };

  async OpenUserMenuSection(section) {
    await this.Buttons.UserMenu.waitFor({state: 'visible'});
    await this.Buttons.UserMenu.click();
    await this.Containers.DropdownContainer.waitFor({state: 'visible'});
    await section.click();
  };

  async OpenHeaderOptionsSection(option) {
    await this.Buttons.HeaderOptionsMenu.click();
    await this.Containers.DropdownContainer.waitFor({state: 'visible'});
    await option.click();
  };

  async UploadNewFile(filePath) {
    await this.Buttons.NewItemMenu.click();
    const [fileChooser] = await Promise.all([
      this.page.waitForEvent('filechooser'),
      this.NewItemMenu.Upload.click(),
    ]);
    await fileChooser.setFiles(filePath);
  };

  async MakeSearch(query) {
    await this.TextBoxes.Search.fill(query);
    await this.page.keyboard.press('Enter');
  };

  async OpenNewItemMenu(option, item?) {
    if (!(await this.Containers.DropdownContainer.isVisible())) {
      await this.Buttons.NewItemMenu.click();
    }
    await this.Containers.DropdownContainer.waitFor({state: 'visible'});
    await option.waitFor({state: 'visible'});
    await option.hover();
    if (item) {
      await item.waitFor({state: 'visible'});
      await item.click();
      await this.page.locator(this.mainLocators.modalWindowLocator).first().waitFor({state: 'visible'});
      await this.Containers.DropdownContainer.waitFor({state: 'hidden', timeout: 5000}).catch(() => {});
      return;
    }
    await option.click();
  };

  SelectOptionInNewItemMenu = {
    NewEmail: async () => await this.OpenNewItemMenu(this.NewItemMenu.NewEmail),
    NewAppointment: async () => await this.OpenNewItemMenu(this.NewItemMenu.NewAppointment),
    NewContact: async () => await this.OpenNewItemMenu(this.NewItemMenu.NewContact),
    NewContactGroup: async () => await this.OpenNewItemMenu(this.NewItemMenu.NewContactGroup),
    Upload: async () => await this.OpenNewItemMenu(this.NewItemMenu.Upload),
    NewFolder: async () => await this.OpenNewItemMenu(this.NewItemMenu.NewFolder),
    OpenDocumentOdt: async () => await this.OpenNewItemMenu(this.NewItemMenu.NewDocument, this.NewItemMenu.OpenDocumentOdt),
    MicrosoftWordDocx: async () => await this.OpenNewItemMenu(this.NewItemMenu.NewDocument, this.NewItemMenu.MicrosoftWordDocx),
    OpenDocumentOds: async () => await this.OpenNewItemMenu(this.NewItemMenu.NewSpreadsheet, this.NewItemMenu.OpenDocumentOds),
    MicrosoftExcelXlsx: async () => await this.OpenNewItemMenu(this.NewItemMenu.NewSpreadsheet, this.NewItemMenu.MicrosoftExcelXlsx),
    OpenDocumentOdp: async () => await this.OpenNewItemMenu(this.NewItemMenu.NewPresentation, this.NewItemMenu.OpenDocumentOdp),
    MicrosoftPowerPointPptx: async () => await this.OpenNewItemMenu(this.NewItemMenu.NewPresentation, this.NewItemMenu.MicrosoftPowerPointPptx),
    CreateNewChat: async () => await this.OpenNewItemMenu(this.NewItemMenu.CreateChat),
    CreateNewChatWsc: async () => await this.OpenNewItemMenu(this.NewItemMenu.CreateWscChat),
    CreateNewVirtualRoom: async () => await this.OpenNewItemMenu(this.NewItemMenu.CreateVirtualRoom),
    CreateNewGroup: async () => await this.OpenNewItemMenu(this.NewItemMenu.CreateGroup),
    CreateNewSpace: async () => await this.OpenNewItemMenu(this.NewItemMenu.CreateSpace),
  };

  SelectOptionInHeaderOptionsMenu = {
    Mails: async () => await this.OpenHeaderOptionsSection(this.HeaderOptionsMenu.Mails),
    Calendars: async () => await this.OpenHeaderOptionsSection(this.HeaderOptionsMenu.Calendars),
    Contacts: async () => await this.OpenHeaderOptionsSection(this.HeaderOptionsMenu.Contacts),
    Files: async () => await this.OpenHeaderOptionsSection(this.HeaderOptionsMenu.Files),
  };
};
