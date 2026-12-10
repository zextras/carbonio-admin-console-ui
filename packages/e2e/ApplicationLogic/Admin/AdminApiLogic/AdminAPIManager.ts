import {Page} from '@playwright/test';
import {BaseAdminAPI} from './BaseAdminAPI';
import {ResetAPI} from './ResetAPI';
import {AccountAPI} from './AccountAPI';
import {ToggleAPI} from './ToggleAPI';
import {DeleteAdminAPI} from './DeleteAdminAPI';
import {CosApi} from './CosApi';
import {FlushCacheAPI} from './FlushCacheAPI';
import {DelegatesAPI} from './DelegatesAPI';

export class AdminAPIManager {
  page: Page;
  baseAdminAPI;
  resetAPI;
  accountAPI;
  toggleAPI;
  deleteAdminAPI;
  cosApi;
  flushCacheAPI;
  delegatesAPI;

  constructor(page: Page) {
    this.page = page;
    this.baseAdminAPI = new BaseAdminAPI(page);
    this.resetAPI = new ResetAPI(page);
    this.accountAPI = new AccountAPI(page);
    this.toggleAPI = new ToggleAPI(page);
    this.deleteAdminAPI = new DeleteAdminAPI(page);
    this.cosApi = new CosApi(page);
    this.flushCacheAPI = new FlushCacheAPI(page);
    this.delegatesAPI = new DelegatesAPI(page);
  };
};
