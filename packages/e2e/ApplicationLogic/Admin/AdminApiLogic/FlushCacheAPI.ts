import {expect, Page} from '@playwright/test';
import {BaseAdminAPI} from './BaseAdminAPI';

export class FlushCacheAPI extends BaseAdminAPI {
  readonly flushCacheRequest = 'FlushCacheRequest';

  constructor(page: Page) {
    super(page);
  }

  async flushAll() {
    const response = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.flushCacheRequest}`, {
      data: {
        Body: {
          FlushCacheRequest: {
            _jsns: 'urn:zimbraAdmin',
            cache: {
              type: 'all',
              allServers: '1',
            },
          },
        },
        Header: {
          context: {
            _jsns: 'urn:zimbra',
            account: {
              by: 'name',
              _content: 'zextras@demo.zextras.io',
            },
          },
        },
      },
    });

    expect(response.ok(), 'FlushCache request should succeed').toBeTruthy();
  }
};
