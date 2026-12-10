import {Page} from '@playwright/test';
import {BaseAdminAPI} from './BaseAdminAPI';

export class ToggleAPI extends BaseAdminAPI {
  constructor(page: Page) {
    super(page);
  }

  async enableToggle(toggleName: string) {
    await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.ModifyConfigRequest}`, {
      data: {
        "Body": {
          "ModifyConfigRequest": {
            "_jsns": "urn:zimbraAdmin",
            "a": [
              {
                "n": toggleName,
                "_content": "TRUE",
              },
            ],
          },
        },
        "Header": {
          "context": {
            "_jsns": "urn:zimbra",
            "account": {
              "by": "name",
              "_content": this.getAdminAccount(),
            },
          },
        },
      },
    });
  }

  async disableToggle(toggleName: string) {
    await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.ModifyConfigRequest}`, {
      data: {
        "Body": {
          "ModifyConfigRequest": {
            "_jsns": "urn:zimbraAdmin",
            "a": [
              {
                "n": toggleName,
                "_content": "FALSE",
              },
            ],
          },
        },
        "Header": {
          "context": {
            "_jsns": "urn:zimbra",
            "account": {
              "by": "name",
              "_content": this.getAdminAccount(),
            },
          },
        },
      },
    });
  }

  async disableAdministration(toggleName: string, userId: string) {
    await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.ModifyAccountRequest}`, {
      data: {
        "Body": {
          "ModifyAccountRequest": {
            "_jsns": "urn:zimbraAdmin",
            "id": `${userId}`,
            "a": [
              {
                "n": toggleName,
                "_content": "FALSE",
              },
            ],
          },
        },
        "Header": {
          "context": {
            "_jsns": "urn:zimbra",
            "account": {
              "by": "name",
              "_content": this.getAdminAccount(),
            },
          },
        },
      },
    });
  }

  async enableAdministration(toggleName: string, userId: string) {
    await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.ModifyAccountRequest}`, {
      data: {
        "Body": {
          "ModifyAccountRequest": {
            "_jsns": "urn:zimbraAdmin",
            "id": `${userId}`,
            "a": [
              {
                "n": toggleName,
                "_content": "TRUE",
              },
            ],
          },
        },
        "Header": {
          "context": {
            "_jsns": "urn:zimbra",
            "account": {
              "by": "name",
              "_content": this.getAdminAccount(),
            },
          },
        },
      },
    });
  }
};
