import {expect} from '@playwright/test';
import {openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {baseAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/BaseAdminAPI';
import {dataVolumes} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Storage/DataVolumes';
import {hsmSettings} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Storage/HSMSettings';
import {storageSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Storage/StorageSideMenu';
import {storageVolumeModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Storage/StorageVolumeModal';
import {test as base} from '../../fixtures';

const test = base.extend({
  adminPage: async ({adminPage, server}, use) => {
    await openAdminTab(adminPage, 'storage');
    const menu = storageSideMenu(adminPage);
    await menu.serversListItem.click();
    await menu.selectServer(await baseAdminApi(adminPage, server.domain).getServerName());
    await use(adminPage);
  },
});

test.describe('Admin. Server Details tests. @AdminTests @shallow', () => {
  test('ATC03-01-01. Select Server. Server details should be visible. @smoke @AdminTests', async ({adminPage}) => {
    const menu = storageSideMenu(adminPage);
    await expect(menu.dataVolumesItem, 'Data Volumes chapter should be visible').toBeVisible();
    await expect(menu.hsmSettingsItem, 'HSM Settings chapter should be visible').toBeVisible();
  });

  test('ATC03-01-02. Open Data Volumes chapter. All volume tables should be visible. @smoke @AdminTests', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    const volumes = dataVolumes(adminPage);
    await expect(volumes.primaryVolumesTable, 'Primary volumes table should be visible').toBeVisible();
    await expect(volumes.secondaryVolumesTable, 'Secondary volumes table should be visible').toBeVisible();
    await expect(volumes.indexerVolumesTable, 'Indexer volumes table should be visible').toBeVisible();
  });

  test('ATC03-01-03. Verify "Data Volumes" header title should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    await expect(dataVolumes(adminPage).headerTitle, '"Data Volumes" header title should be visible').toBeVisible();
  });

  test('ATC03-01-04. Verify "NEW VOLUME" button should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    await expect(dataVolumes(adminPage).newVolumeButton, '"NEW VOLUME" button should be visible').toBeVisible();
  });

  test('ATC03-01-05. Verify Storage Volume modal should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    await dataVolumes(adminPage).newVolumeButton.click();
    await expect(storageVolumeModal(adminPage).mainContainer, 'Modal window should be visible').toBeVisible();
  });

  test('ATC03-01-06. Verify modal header title should be visible', async ({adminPage, server}) => {
    const serverName = await baseAdminApi(adminPage, server.domain).getServerName();
    await storageSideMenu(adminPage).dataVolumesItem.click();
    await dataVolumes(adminPage).newVolumeButton.click();
    await expect(storageVolumeModal(adminPage).headerTitle(serverName), 'Header title should be visible').toBeVisible();
  });

  test('ATC03-01-07. Verify Storage Volume modal should close via Cancel button', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    await dataVolumes(adminPage).newVolumeButton.click();
    const modal = storageVolumeModal(adminPage);
    await modal.cancelButton.click();
    await expect(modal.mainContainer, 'Modal window should not be visible').toBeHidden();
  });

  test('ATC03-01-08. Verify Storage Volume modal should close via Close button', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    await dataVolumes(adminPage).newVolumeButton.click();
    const modal = storageVolumeModal(adminPage);
    await modal.closeButton.click();
    await expect(modal.mainContainer, 'Modal window should not be visible').toBeHidden();
  });

  test('ATC03-01-09. Verify HSM Settings header should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).hsmSettingsItem.click();
    await expect(hsmSettings(adminPage).headerTitle, 'HSM Settings header should be visible').toBeVisible();
  });

  test('ATC03-01-10. Verify default input values should be correct', async ({adminPage}) => {
    await storageSideMenu(adminPage).hsmSettingsItem.click();
    const hsm = hsmSettings(adminPage);
    await expect(hsm.scheduleInput, 'Schedule input should have default value').toHaveValue('0 2 * * *');
    await expect(hsm.minimumSpaceThresholdInput, 'Minimum space threshold should have default value').toHaveValue('1024');
  });

  test('ATC03-01-11. Verify policies list with "Policy Name" should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).hsmSettingsItem.click();
    const hsm = hsmSettings(adminPage);
    await expect(hsm.tableContainer, 'Policies list should be visible').toBeVisible();
    await expect(hsm.policyName, '"Policy Name" column should be visible').toBeVisible();
  });

  test('ATC03-01-12. Verify "NEW" and "RUN ALL" buttons should be enabled by default', async ({adminPage}) => {
    await storageSideMenu(adminPage).hsmSettingsItem.click();
    const hsm = hsmSettings(adminPage);
    await expect(hsm.newButton, '"NEW" button should be enabled').toBeEnabled();
    await expect(hsm.runAllButton, '"RUN ALL" button should be enabled').toBeEnabled();
  });

  test('ATC03-01-13. Verify "DELETE" button should be disabled by default', async ({adminPage}) => {
    await storageSideMenu(adminPage).hsmSettingsItem.click();
    await expect(hsmSettings(adminPage).deleteButton, '"DELETE" button should be disabled').toBeDisabled();
  });

  test('ATC03-01-14. Verify Volume Name input on Definition tab in modal should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    await dataVolumes(adminPage).newVolumeButton.click();
    await expect(storageVolumeModal(adminPage).definitionVolumeNameInput, 'Volume Name input should be visible').toBeVisible();
  });

  test('ATC03-01-15. Verify Storage Type dropdown on Definition tab in modal should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    await dataVolumes(adminPage).newVolumeButton.click();
    // A new volume starts on the first storage type (volumeAllocationList in apps/admin-ui-storage).
    await expect(
      storageVolumeModal(adminPage).definitionStorageTypeDropdown,
      'Storage Type should start on Local Block Device',
    ).toHaveText('Local Block Device');
  });

  test('ATC03-01-16. Click Storage Type dropdown on Definition tab in modal. Dropdown options list should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    await dataVolumes(adminPage).newVolumeButton.click();
    const modal = storageVolumeModal(adminPage);
    await modal.definitionStorageTypeDropdown.click();
    await expect(modal.dropdownContainer, 'Dropdown options list should be visible').toBeVisible();
  });

  test('ATC03-01-17. Click Config tab in modal. Config inputs should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    await dataVolumes(adminPage).newVolumeButton.click();
    const modal = storageVolumeModal(adminPage);
    await modal.configTab.click();
    await expect(modal.configPathInput, 'Path input should be visible').toBeVisible();
    await expect(modal.configCompressionThresholdInput, 'Compression Threshold input should be visible').toBeVisible();
  });

  test('ATC03-01-18. Verify Volume type radio buttons on Config tab in modal should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    await dataVolumes(adminPage).newVolumeButton.click();
    const modal = storageVolumeModal(adminPage);
    await modal.configTab.click();
    // The wizard starts with no volume type selected: the admin must pick one (admin console
    // apps/admin-ui-storage/src/views/data-volumes/create-volume/advanced-create-volume/create-mailstores-volume.tsx,
    // defaultValues.volumeMain is 0).
    await expect(modal.primaryVolumeRadio, 'Primary Volume radio button should not be checked').not.toBeChecked();
    await expect(modal.secondaryVolumeRadio, 'Secondary Volume radio button should not be checked').not.toBeChecked();
    await expect(modal.indexVolumeRadio, 'Index Volume radio button should not be checked').not.toBeChecked();

    await modal.secondaryVolumeRadio.click();
    await expect(modal.secondaryVolumeRadio, 'Secondary Volume radio button should be checked after a click').toBeChecked();
    await expect(modal.primaryVolumeRadio, 'Primary Volume radio button should stay unchecked').not.toBeChecked();
  });

  test('ATC03-01-19. Verify Enable Compression and Set as Current toggles on Config tab in modal should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    await dataVolumes(adminPage).newVolumeButton.click();
    const modal = storageVolumeModal(adminPage);
    await modal.configTab.click();
    // Both are off by default (create-mailstores-volume.tsx, defaultValues.isCompression and isCurrent).
    await expect(modal.enableCompressionSwitch, 'Enable Compression toggle should be off').not.toBeChecked();
    await expect(modal.setAsCurrentSwitch, 'Set as current toggle should be off').not.toBeChecked();
  });

  test('ATC03-01-20. Click Create tab in modal. Review title should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    await dataVolumes(adminPage).newVolumeButton.click();
    const modal = storageVolumeModal(adminPage);
    await modal.configTab.click();
    await modal.createTab.click();
    await expect(modal.reviewTitle, 'Review title should be visible').toBeVisible();
  });

  test('ATC03-01-21. Click Create tab in modal. Definition and Configuration containers should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    await dataVolumes(adminPage).newVolumeButton.click();
    const modal = storageVolumeModal(adminPage);
    await modal.configTab.click();
    await modal.createTab.click();
    await expect(modal.definitionContainer, 'Definition container should be visible').toBeVisible();
    await expect(modal.configurationContainer, 'Configuration container should be visible').toBeVisible();
  });

  test('ATC03-01-22. Verify volume table columns. Primary and Secondary include Compression, Indexer does not, and no table shows ID', async ({
    adminPage,
  }) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    const volumes = dataVolumes(adminPage);
    const sharedColumns = ['Name', 'Storage Type', 'Path', 'Current'];

    for (const column of sharedColumns) {
      await expect(
        volumes.columnHeader(volumes.primaryVolumesTable, column),
        `Primary should show the ${column} column`,
      ).toBeVisible();
      await expect(
        volumes.columnHeader(volumes.secondaryVolumesTable, column),
        `Secondary should show the ${column} column`,
      ).toBeVisible();
      await expect(
        volumes.columnHeader(volumes.indexerVolumesTable, column),
        `Indexer should show the ${column} column`,
      ).toBeVisible();
    }

    await expect(
      volumes.columnHeader(volumes.primaryVolumesTable, 'Compression'),
      'Primary should show the Compression column',
    ).toBeVisible();
    await expect(
      volumes.columnHeader(volumes.secondaryVolumesTable, 'Compression'),
      'Secondary should show the Compression column',
    ).toBeVisible();
    await expect(
      volumes.columnHeader(volumes.indexerVolumesTable, 'Compression'),
      'Indexer should not show the Compression column',
    ).toHaveCount(0);

    await expect(
      volumes.columnHeader(volumes.primaryVolumesTable, 'ID'),
      'Primary should not show the ID column',
    ).toHaveCount(0);
    await expect(
      volumes.columnHeader(volumes.secondaryVolumesTable, 'ID'),
      'Secondary should not show the ID column',
    ).toHaveCount(0);
    await expect(
      volumes.columnHeader(volumes.indexerVolumesTable, 'ID'),
      'Indexer should not show the ID column',
    ).toHaveCount(0);
  });

  test('ATC03-01-23. Verify each volume table result line matches its row count', async ({adminPage}) => {
    await storageSideMenu(adminPage).dataVolumesItem.click();
    const volumes = dataVolumes(adminPage);
    const tables = [
      {name: 'Primary', table: volumes.primaryVolumesTable, section: volumes.primarySection},
      {name: 'Secondary', table: volumes.secondaryVolumesTable, section: volumes.secondarySection},
      {name: 'Indexer', table: volumes.indexerVolumesTable, section: volumes.indexerSection},
    ];

    for (const {name, table, section} of tables) {
      await expect(table, `${name} volumes table should be visible`).toBeVisible();
      // The footer stays hidden while the table is loading, so wait for the count before reading rows.
      await expect(
        section.getByText(/^\d+ results?$/),
        `${name} should show a result count`,
      ).toBeVisible();
      const rowCount = await volumes.volumeRows(table).count();
      const resultLabel = volumes.resultCountLabel(rowCount);
      await expect(
        section.getByText(resultLabel, {exact: true}),
        `${name} should show ${resultLabel}`,
      ).toBeVisible();
    }
  });
});
