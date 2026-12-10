import {test, BaseTest} from '../../BaseTest';
import {expect} from '@playwright/test';
import {runCleanupDomains} from '../../cleanupHelpers';

test.describe('Admin. Server Details tests. @AdminTests', async () => {
  test.beforeEach(async ({adminPageManager, adminApiManager}) => {
    runCleanupDomains();
    BaseTest.setAdminSuite.storage();
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Storage);
    await adminPageManager.storageSideMenu.List.GlobalServers.ServersList.click();
    await adminPageManager.storageSideMenu.SelectServer(await adminApiManager.baseAdminAPI.GetServerName());
  });

  test.afterEach(async ({adminPage}) => {
    runCleanupDomains();
    await adminPage.close();
  });

  test('ATC03-01-01. Select Server. Server details should be visible. @smoke @AdminTests', async ({adminPageManager}) => {
    BaseTest.setSuite.smoke();
    await expect(adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes, 'Data Volumes chapter should be visible').toBeVisible();
    await expect(adminPageManager.storageSideMenu.List.ServerDetails.HSMSettings, 'HSM Settings chapter should be visible').toBeVisible();
  });

  test('ATC03-01-02. Open Data Volumes chapter. All volume tables should be visible. @smoke @AdminTests', async ({adminPageManager}) => {
    BaseTest.setSuite.smoke();
    adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await expect(adminPageManager.dataVolumes.Elements.VolumesTableRow.first(), 'Volume table has at least one row').toBeVisible();
    await expect(adminPageManager.dataVolumes.Elements.VolumesTableRow.nth(1), 'Second volume table should be visible').toBeVisible();
  });

  test('ATC03-01-03. Verify "Data Volumes" header title should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await expect(adminPageManager.dataVolumes.Title.HeaderTitle, '"Data Volumes" header title should be visible').toBeVisible();
  });

  test('ATC03-01-04. Verify "NEW VOLUME" button should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await expect(adminPageManager.dataVolumes.Buttons.NewVolume, '"NEW VOLUME" button should be visible').toBeVisible();
  });

  test('ATC03-01-05. Verify Storage Volume modal should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await adminPageManager.dataVolumes.Buttons.NewVolume.click();
    await expect(adminPageManager.storageVolumeModal.Containers.MainContainer, 'Modal window should be visible').toBeVisible();
  });

  test('ATC03-01-06. Verify modal header title should be visible', async ({adminPageManager, adminApiManager}) => {
    const serverName = await adminApiManager.baseAdminAPI.GetServerName();
    await adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await adminPageManager.dataVolumes.Buttons.NewVolume.click();
    await expect(adminPageManager.storageVolumeModal.Elements.HeaderTitle(serverName), 'Header title should be visible').toBeVisible();
  });

  test('ATC03-01-07. Verify Storage Volume modal should close via Cancel button', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await adminPageManager.dataVolumes.Buttons.NewVolume.click();
    await adminPageManager.storageVolumeModal.Buttons.Cancel.click();
    await expect(adminPageManager.storageVolumeModal.Containers.MainContainer, 'Modal window should not be visible').not.toBeVisible();
  });

  test('ATC03-01-08. Verify Storage Volume modal should close via Close button', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await adminPageManager.dataVolumes.Buttons.NewVolume.click();
    await adminPageManager.storageVolumeModal.Buttons.Close.click();
    await expect(adminPageManager.storageVolumeModal.Containers.MainContainer, 'Modal window should not be visible').not.toBeVisible();
  });

  test('ATC03-01-09. Verify HSM Settings header should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.HSMSettings.click();
    await expect(adminPageManager.hSMSettings.Title.HeaderTitle, 'HSM Settings header should be visible').toBeVisible();
  });

  test('ATC03-01-10. Verify default input values should be correct', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.HSMSettings.click();
    await expect(adminPageManager.hSMSettings.Input.Schedule, 'Schedule input should have default value').toHaveValue('0 2 * * *');
    await expect(adminPageManager.hSMSettings.Input.MinimumSpaceThreshold, 'Minimum space threshold should have default value').toHaveValue('1024');
  });

  test('ATC03-01-11. Verify policies list with "Policy Name" should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.HSMSettings.click();
    await expect(adminPageManager.hSMSettings.Elements.TableContainer, 'Policies list should be visible').toBeVisible();
    await expect(adminPageManager.hSMSettings.Title.PolicyName, '"Policy Name" column should be visible').toBeVisible();
  });

  test('ATC03-01-12. Verify "NEW" and "RUN ALL" buttons should be enabled by default', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.HSMSettings.click();
    await expect(adminPageManager.hSMSettings.Buttons.New, '"NEW" button should be enabled').toBeEnabled();
    await expect(adminPageManager.hSMSettings.Buttons.RunAll, '"RUN ALL" button should be enabled').toBeEnabled();
  });

  test('ATC03-01-13. Verify "DELETE" button should be disabled by default', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.HSMSettings.click();
    await expect(adminPageManager.hSMSettings.Buttons.Delete, '"DELETE" button should be disabled').toBeDisabled();
  });

  test('ATC03-01-14. Verify Volume Name input on Definition tab in modal should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await adminPageManager.dataVolumes.Buttons.NewVolume.click();
    await expect(adminPageManager.storageVolumeModal.Inputs.DefinitionVolumeName, 'Volume Name input should be visible').toBeVisible();
  });

  test('ATC03-01-15. Verify Storage Type dropdown on Definition tab in modal should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await adminPageManager.dataVolumes.Buttons.NewVolume.click();
    await expect(adminPageManager.storageVolumeModal.Dropdowns.DefinitionStorageType, 'Storage Type dropdown should be visible').toBeVisible();
  });

  test('ATC03-01-16. Click Storage Type dropdown on Definition tab in modal. Dropdown options list should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await adminPageManager.dataVolumes.Buttons.NewVolume.click();
    await adminPageManager.storageVolumeModal.Dropdowns.DefinitionStorageType.click();
    await expect(adminPageManager.storageVolumeModal.Containers.DropdownContainer, 'Dropdown options list should be visible').toBeVisible();
  });

  test('ATC03-01-17. Click Config tab in modal. Config inputs should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await adminPageManager.dataVolumes.Buttons.NewVolume.click();
    await adminPageManager.storageVolumeModal.Tabs.Config.click();
    await expect(adminPageManager.storageVolumeModal.Inputs.ConfigPath, 'Path input should be visible').toBeVisible();
    await expect(adminPageManager.storageVolumeModal.Inputs.ConfigCompressionThreshold, 'Compression Threshold input should be visible').toBeVisible();
  });

  test('ATC03-01-18. Verify Volume type radio buttons on Config tab in modal should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await adminPageManager.dataVolumes.Buttons.NewVolume.click();
    await adminPageManager.storageVolumeModal.Tabs.Config.click();
    await expect(adminPageManager.storageVolumeModal.RadioButtons.PrimaryVolume, 'Primary Volume radio button should be visible').toBeVisible();
    await expect(adminPageManager.storageVolumeModal.RadioButtons.SecondaryVolume, 'Secondary Volume radio button should be visible').toBeVisible();
    await expect(adminPageManager.storageVolumeModal.RadioButtons.IndexVolume, 'Index Volume radio button should be visible').toBeVisible();
  });

  test('ATC03-01-19. Verify Enable Compression and Set as Current toggles on Config tab in modal should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await adminPageManager.dataVolumes.Buttons.NewVolume.click();
    await adminPageManager.storageVolumeModal.Tabs.Config.click();
    await expect(adminPageManager.storageVolumeModal.Toggles.EnableCompression, 'Enable Compression toggle should be visible').toBeVisible();
    await expect(adminPageManager.storageVolumeModal.Toggles.SetAsCurrent, 'Set as сurrent toggle should be visible').toBeVisible();
  });

  test('ATC03-01-20. Click Create tab in modal. Review title should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await adminPageManager.dataVolumes.Buttons.NewVolume.click();
    await adminPageManager.storageVolumeModal.Tabs.Config.click();
    await adminPageManager.storageVolumeModal.Tabs.Create.click();
    await expect(adminPageManager.storageVolumeModal.Elements.ReviewTitle, 'Review title should be visible').toBeVisible();
  });

  test('ATC03-01-21. Click Create tab in modal. Definition and Configuration containers should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.ServerDetails.DataVolumes.click();
    await adminPageManager.dataVolumes.Buttons.NewVolume.click();
    await adminPageManager.storageVolumeModal.Tabs.Config.click();
    await adminPageManager.storageVolumeModal.Tabs.Create.click();
    await expect(adminPageManager.storageVolumeModal.Containers.DefinitionContainer, 'Definition container should be visible').toBeVisible();
    await expect(adminPageManager.storageVolumeModal.Containers.ConfigurationContainer, 'Configuration container should be visible').toBeVisible();
  });
});
