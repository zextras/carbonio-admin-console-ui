import {Page} from '@playwright/test';
import {BaseAdminPage} from './BaseAdminPage';
import {AdminHeaderMenu} from '../Components/AdminHeaderMenu';
import {AdminSideMenu} from '../Components/AdminSideMenu';
import {ClassOfServiceSideMenu} from '../Components/ClassOfService/ClassOfServiceSideMenu';
import {COSList} from '../Components/ClassOfService/COSList';
import {Dashboard} from '../Components/Dashboard/Dashboard';
import {GeneralInformation} from '../Components/ClassOfService/GeneralInformation';
import {Notifications} from '../Components/Notifications/Notifications';
import {DomainsSideMenu} from '../Components/Domains/DomainsSideMenu';
import {DomainsDetailsWhitelabelSettings} from '../Components/Domains/DomainsDetailsWhitelabelSettings';
import {DomainsGlobalWhitelabelSettings} from '../Components/Domains/DomainsGlobalWhitelabelSettings';
import {DomainsDistributionList} from '../Components/Domains/domainsDistributionList';
import {DomainsAccountsList} from '../Components/Domains/DomainsAccountsList';
import {DomainsResourcesList} from '../Components/Domains/DomainsResourcesList';
import {ServersList} from '../Components/Storage/ServersList';
import {StorageSideMenu} from '../Components/Storage/StorageSideMenu';
import {DataVolumes} from '../Components/Storage/DataVolumes';
import {ResetModal} from '../Components/Modals/ResetModal';
import {DeleteCosModal} from '../Components/Modals/DeleteCosModal';
import {CreateAccountWizardModal} from '../Components/Modals/CreateAccountWizardModal';
import {DomainsDetailsMailboxQuota} from '../Components/Domains/DomainsDetailsMailboxQuota';
import {AccountDetailModal} from '../Components/Modals/AccountDetailModal';
import {CreateResourceModal} from '../Components/Modals/CreateResourceModal';
import {Subscription} from '../Components/Subscription/Subscription';
import {SubscriptionPage} from '../Components/Subscription/SubscriptionPage';
import {Privacy} from '../Components/Privacy';
import {BackupServersList} from '../Components/Backup/BackupServersList';
import {Advanced} from '../Components/Backup/Advanced';
import {AdvancedConfiguration} from '../Components/Backup/AdvancedConfiguration';
import {BackupSideMenu} from '../Components/Backup/BackupSideMenu';
import {GlobalServerConfig} from '../Components/Backup/GlobalServerConfig';
import {DomainsGlobalGeneralSettings} from '../Components/Domains/DomainsGlobalGeneralSettings';
import {DomainsSettings} from '../Components/Domains/DomainsSettings';
import {DomainsList} from '../Components/Domains/DomainsList';
import {DomainsAdministrationRights} from '../Components/Domains/DomainsAdministrationRights';
import {DomainsAdministratorsModal} from '../Components/Domains/DomainsAdministratorsModal';
import {DomainsUserNameModal} from '../Components/Domains/DomainsUserNameModal';
import {DomainsDeleteAccountModal} from '../Components/Domains/DomainsDeleteAccountModal';
import {DomainsRestoreAccountList} from '../Components/Domains/DomainsRestoreAccountList';
import {DomainsCreateTab} from '../Components/Domains/DomainsCreateTab';
import {DomainsDelegatedAdminsModal} from '../Components/Domains/DomainsDelegatedAdminsModal';
import {DelegatedDomainAdmins} from '../Components/Domains/DelegatedDomainAdmins';
import {UserNameAdministrationTab} from '../Components/Domains/UserNameAdministrationTab';
import {UserNameGeneralTab} from '../Components/Domains/UserNameGeneralTab';
import {UserNameDelegatesTab} from '../Components/Domains/UserNameDelegatesTab';
import {AdminLoginPage} from '../Pages/AdminLoginPage';
import { NewCOS } from '../Components/ClassOfService/NewCOS';
import { Features } from '../Components/ClassOfService/Features';
import { UserNameProfileTab } from '../Components/Domains/UserNameProfileTab';
import { UserNamePreferencesTab } from '../Components/Domains/UserNamePreferencesTab';
import { UserNameConfigurationTab } from '../Components/Domains/UserNameConfigurationTab';
import { Home } from '../Components/Home/Home';
import { MailTransferAgentSideMenu } from '../Components/MailTransferAgent/MailTransferAgentSideMenu';
import { InboundFlowAndSecurity } from '../Components/MailTransferAgent/InboundFlowAndSecurity';
import { Queue } from '../Components/MailTransferAgent/Queue';
import { General } from '../Components/MailTransferAgent/General';
import { LegalHold } from '../Components/LegalHold/LegalHold';
import { Operations } from '../Components/Operations/Operations';
import { s3Connectors } from '../Components/Storage/S3Connectors';
import { ConnectNewS3Modal } from '../Components/Storage/ConnectNewS3Modal';
import { HSMSettings } from '../Components/Storage/HSMSettings';
import { StorageVolumeModal } from '../Components/Storage/StorageVolumeModal';
import { OutboundFlow } from '../Components/MailTransferAgent/OutboundFlow';
import { AntivirusAntispam } from '../Components/MailTransferAgent/AntivirusAntispam';
import { AdvancedMTA } from '../Components/MailTransferAgent/AdvancedMTA';
import { PostscreenTuning } from '../Components/MailTransferAgent/PostscreenTuning';
import { DomainsGlobalAddressList } from '../Components/Domains/DomainsGlobalAddressList';
import { DomainsAuth } from '../Components/Domains/DomainsAuth';
import { DomainsDetailsSAML } from '../Components/Domains/DomainsDetailsSAML';
import { ServerPools } from '../Components/ClassOfService/ServerPools';
import { AdvancedCOS } from '../Components/ClassOfService/AdvancedCOS';
import { PreferencesCOS } from '../Components/ClassOfService/PreferencesCOS';
import { DomainsQuarantine } from '../Components/Domains/DomainsQuarantine';
import { DomainsActiveSync } from '../Components/Domains/DomainsActiveSync';
import { DomainsTwoFactorAuthentication } from '../Components/Domains/DomainsTwoFactorAuthentication';
import { SpecificServerConfiguration } from '../Components/Backup/SpecificServerConfiguration';
import { DomainsServices } from '../Components/Domains/DomainsServices';
import { DomainsVirtualHostsAndCertificates } from '../Components/Domains/DomainsVirtualHostsAndCertificates';

export class AdminPageManager {
  page: Page;
  baseAdminPage;
  adminHeaderMenu;
  adminSideMenu;
  dashboard;
  notifications;
  subscription;
  subscriptionPage;
  privacy;
  adminLoginPage;

  //#region Home
  home;

  // #region Class of Service
  classOfServiceSideMenu;
  cosList;
  generalInformation;
  newCos;
  features;
  serverPools;
  advancedCOS;
  preferencesCOS;

  // #region Domains
  domainsSideMenu;
  domainsDetailsWhitelabelSettings;
  domainsGlobalWhitelabelSettings;
  domainsDistributionList;
  domainsAccountsList;
  resetModal;
  deleteCosModal;
  createAccountWizardModal;
  domainsDetailsMailboxQuota;
  accountDetailModal;
  domainsResourcesList;
  createResourceModal;
  domainsGlobalGeneralSettings;
  domainsSettings;
  domainsList;
  domainsAdministrationRights;
  domainsAdministratorsModal;
  domainsUserNameModal;
  domainsDeleteAccountModal;
  domainsRestoreAccountList;
  domainsGlobalAddressList;
  domainsAuth;
  domainsDetailsSAML;
  domainsQuarantine;
  domainsActiveSync;
  domainsTwoFactorAuthentication;
  domainsServices;
  domainsVirtualHostsAndCertificates;

  //domainsChangesModal;
  domainsCreateTab;
  domainsDelegatedAdminsModal;
  delegatedDomainAdmins;
  userNameAdministrationTab;
  userNameGeneralTab;
  userNameDelegatesTab;
  userNameProfileTab;
  userNameConfigurationTab;
  userNamePreferencesTab;
  // #endregion

  // #region Storage
  storageSideMenu;
  serversList;
  dataVolumes;
  s3Connectors;
  connectNewS3Modal;
  hSMSettings;
  storageVolumeModal;

  // #region backup
  backupSideMenu;
  backupServersList;
  advanced;
  globalServerConfig;
  advancedConfiguration;
  specificServerConfiguration;

  // #region Mail Transfer Agent
  mailTransferAgentSideMenu;
  inboundFlowAndSecurity;
  queue;
  general;
  outboundFlow;
  antivirusAntispam;
  advancedMTA;
  postscreenTuning;

  // #region legalHold
  legalHold;

  // #region Operations
  operations;

  constructor(page: Page) {
    this.page = page;
    this.baseAdminPage = new BaseAdminPage(page);
    this.adminHeaderMenu = new AdminHeaderMenu(page);
    this.adminSideMenu = new AdminSideMenu(page);
    this.dashboard = new Dashboard(page);
    this.notifications = new Notifications(page);
    this.resetModal = new ResetModal(page);
    this.deleteCosModal = new DeleteCosModal(page);
    this.subscription = new Subscription(page);
    this.subscriptionPage = new SubscriptionPage(page);
    this.privacy = new Privacy(page);
    this.adminLoginPage = new AdminLoginPage(page);

    //#region Home
    this.home = new Home(page);

    // #region Class of Service
    this.classOfServiceSideMenu = new ClassOfServiceSideMenu(page);
    this.cosList = new COSList(page);
    this.generalInformation = new GeneralInformation(page);
    this.newCos = new NewCOS(page);
    this.features = new Features(page);
    this.serverPools = new ServerPools(page);
    this.advancedCOS = new AdvancedCOS(page);
    this.preferencesCOS = new PreferencesCOS(page);

    // #region Domains
    this.domainsSideMenu = new DomainsSideMenu(page);
    this.domainsDetailsWhitelabelSettings = new DomainsDetailsWhitelabelSettings(page);
    this.domainsGlobalWhitelabelSettings = new DomainsGlobalWhitelabelSettings(page);
    this.domainsDistributionList = new DomainsDistributionList(page);
    this.domainsAccountsList = new DomainsAccountsList(page);
    this.createAccountWizardModal = new CreateAccountWizardModal(page);
    this.domainsDetailsMailboxQuota = new DomainsDetailsMailboxQuota(page);
    this.accountDetailModal = new AccountDetailModal(page);
    this.domainsResourcesList = new DomainsResourcesList(page);
    this.createResourceModal = new CreateResourceModal(page);
    this.domainsGlobalGeneralSettings = new DomainsGlobalGeneralSettings(page);
    this.domainsSettings = new DomainsSettings(page);
    this.domainsList = new DomainsList(page);
    this.domainsAdministrationRights = new DomainsAdministrationRights(page);
    this.domainsAdministratorsModal = new DomainsAdministratorsModal(page);
    this.domainsUserNameModal = new DomainsUserNameModal(page);
    this.domainsDeleteAccountModal = new DomainsDeleteAccountModal(page);
    this.domainsRestoreAccountList = new DomainsRestoreAccountList(page);
    this.domainsCreateTab = new DomainsCreateTab(page);
    this.domainsDelegatedAdminsModal = new DomainsDelegatedAdminsModal(page);
    this.delegatedDomainAdmins = new DelegatedDomainAdmins(page);
    this.userNameAdministrationTab = new UserNameAdministrationTab(page);
    this.userNameGeneralTab = new UserNameGeneralTab(page);
    this.userNameDelegatesTab = new UserNameDelegatesTab(page);
    this.userNameProfileTab = new UserNameProfileTab(page);
    this.userNameConfigurationTab = new UserNameConfigurationTab(page);
    this.userNamePreferencesTab = new UserNamePreferencesTab(page);
    this.domainsGlobalAddressList = new DomainsGlobalAddressList(page);
    this.domainsAuth = new DomainsAuth(page);
    this.domainsDetailsSAML = new DomainsDetailsSAML(page);
    this.domainsQuarantine = new DomainsQuarantine(page);
    this.domainsActiveSync = new DomainsActiveSync(page);
    this.domainsTwoFactorAuthentication = new DomainsTwoFactorAuthentication(page);
    this.domainsServices = new DomainsServices(page);
    this.domainsVirtualHostsAndCertificates = new DomainsVirtualHostsAndCertificates(page);
    
    // #endregion

    // #region Storage
    this.storageSideMenu = new StorageSideMenu(page);
    this.serversList = new ServersList(page);
    this.dataVolumes = new DataVolumes(page);
    this.s3Connectors = new s3Connectors(page);
    this.connectNewS3Modal = new ConnectNewS3Modal(page);
    this.hSMSettings = new HSMSettings(page);
    this.storageVolumeModal = new StorageVolumeModal(page);
    // #endregion

    // #region backup
    this.backupServersList = new BackupServersList(page);
    this.advanced = new Advanced(page);
    this.advancedConfiguration = new AdvancedConfiguration(page);
    this.backupSideMenu = new BackupSideMenu(page);
    this.globalServerConfig = new GlobalServerConfig(page);
    this.specificServerConfiguration = new SpecificServerConfiguration(page);

    // #region Mail Transfer Agent
    this.mailTransferAgentSideMenu = new MailTransferAgentSideMenu(page);
    this.inboundFlowAndSecurity = new InboundFlowAndSecurity(page);
    this.queue = new Queue(page);
    this.general = new General(page);
    this.outboundFlow = new OutboundFlow(page);
    this.antivirusAntispam = new AntivirusAntispam(page);
    this.advancedMTA = new AdvancedMTA(page);
    this.postscreenTuning = new PostscreenTuning(page);

    // #region Legal Hold
    this.legalHold = new LegalHold(page);

    // #region Operations
    this.operations = new Operations(page);
  };
};
