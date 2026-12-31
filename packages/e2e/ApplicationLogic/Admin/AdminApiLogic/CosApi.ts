import {expect, type Page} from '@playwright/test';
import {
  SOAP_REQUESTS,
  SOAP_URL,
  STORAGES_HEADERS,
  STORAGES_QUOTA_URL,
  adminAccount,
  getResponseBody,
} from './BaseAdminAPI';

type CosTotalQuota = {type: 'limited' | 'unlimited'; value?: number; source: 'global' | 'cos'};

const COS_TOGGLES = {
  SaveToSent: 'zimbraPrefSaveToSent',
} as const;

export function cosApi(page: Page, domain: string) {
  const admin = adminAccount(domain);

  async function createCos(name: string, description: string, notes: string): Promise<string | undefined> {
    let cosId: string | undefined;
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.CreateCosRequest}`, {
      data: {
        Body: {
          CreateCosRequest: {
            _jsns: 'urn:zimbraAdmin',
            name: {_content: `${name}`},
            a: [
              {n: 'zimbraNotes', _content: `${notes}`},
              {n: 'description', _content: `${description}`},
              {n: 'cn', _content: `${name}`},
            ],
          },
        },
        Header: {
          context: {
            _jsns: 'urn:zimbra',
            session: {type: 'admin', id: '32036', _content: '32036'},
            account: {by: 'name', _content: admin},
            authToken: [{}],
            userAgent: {
              name: 'CarbonioWebClient - Firefox 143.0 (Windows)',
              version: '25.9.0_ZEXTRAS_202509 carbonio 20250902-1300 FOSS',
            },
          },
        },
      },
    });

    const body = await getResponseBody(response);

    if (body.Body.CreateCosResponse.cos[0]) {
      cosId = body.Body.CreateCosResponse.cos[0].id;
    }

    return cosId;
  }

  async function deleteCosById(id: string) {
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.DeleteCosRequest}`, {
      data: {
        Body: {
          DeleteCosRequest: {
            _jsns: 'urn:zimbraAdmin',
            id: {_content: `${id}`},
          },
        },
        Header: {
          context: {
            _jsns: 'urn:zimbra',
            session: {type: 'admin', id: '33980', _content: '33980'},
            account: {by: 'name', _content: admin},
            authToken: [{}],
            userAgent: {
              name: 'CarbonioWebClient - Firefox 143.0 (Windows)',
              version: '25.9.0_ZEXTRAS_202509 carbonio 20250902-1300 FOSS',
            },
          },
        },
      },
    });
  }

  // Deletes a COS a test created. Does nothing if it does not exist: the test failed before creating it,
  // or deleted it itself.
  async function deleteCos(name: string) {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.GetCosRequest}`, {
      data: {
        Body: {GetCosRequest: {_jsns: 'urn:zimbraAdmin', cos: {by: 'name', _content: name}}},
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}, authToken: [{}]},
        },
      },
    });
    const body = await getResponseBody(response);
    const id: string | undefined = body.Body.GetCosResponse?.cos?.[0]?.id;
    if (id) {
      await deleteCosById(id);
    }
  }

  async function getCosIdByName(name: string): Promise<string> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.GetCosRequest}`, {
      data: {
        Body: {GetCosRequest: {_jsns: 'urn:zimbraAdmin', cos: {by: 'name', _content: name}}},
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}, authToken: [{}]},
        },
      },
    });

    const body = await getResponseBody(response);
    return body.Body.GetCosResponse.cos[0].id;
  }

  async function getCosAttributes(name: string, attrNames: Array<string>): Promise<Record<string, string>> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.GetCosRequest}`, {
      data: {
        Body: {GetCosRequest: {_jsns: 'urn:zimbraAdmin', cos: {by: 'name', _content: name}}},
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}, authToken: [{}]},
        },
      },
    });

    const body = await getResponseBody(response);
    const attrs: Array<{n: string; _content?: string}> = body.Body.GetCosResponse.cos[0].a ?? [];
    const wanted = new Set(attrNames);
    const result: Record<string, string> = {};
    for (const attr of attrs) {
      if (wanted.has(attr.n) && attr._content !== undefined) {
        result[attr.n] = String(attr._content);
      }
    }
    return result;
  }

  // Leaves the COS with no pool servers. The server fills a new COS's pool with the mailbox servers, so a test
  // that needs an empty pool must empty it. Clears it as the console's Server Pools tab does when the last
  // server is disabled (admin console apps/admin-ui-cos/src/views/cos/cos-server-pools/cos-server-pools.tsx).
  async function clearMailHostPool(cosName: string) {
    const cosId = await getCosIdByName(cosName);
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.UpdateCosRequest}`, {
      data: {
        Body: {
          ModifyCosRequest: {
            _jsns: 'urn:zimbraAdmin',
            id: {_content: cosId},
            a: [{n: 'zimbraMailHostPool', _content: ''}],
          },
        },
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}, authToken: [{}]},
        },
      },
    });
    const body = await getResponseBody(response);
    expect(body.Body?.Fault, 'ModifyCosRequest clearing zimbraMailHostPool should not return a SOAP Fault').toBeUndefined();
  }

  async function enableCosToggle(cosName: string, toggleName: string) {
    const cosId = await getCosIdByName(cosName);
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.UpdateCosRequest}`, {
      data: {
        Body: {
          ModifyCosRequest: {
            _jsns: 'urn:zimbraAdmin',
            id: {_content: cosId},
            a: [{n: toggleName, _content: 'TRUE'}],
          },
        },
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}, authToken: [{}]},
        },
      },
    });
    const body = await getResponseBody(response);
    expect(body.Body?.Fault, `ModifyCosRequest for ${toggleName} should not return a SOAP Fault`).toBeUndefined();
    expect(response.ok(), `ModifyCosRequest for ${toggleName} should succeed`).toBe(true);
    // Workaround for carbonio-advanced 4.58+: ModifyCosRequest on `default` leaves cached accounts
    // without a COS reference, making subsequent ModifyAccountRequest fail with UnknownCosException
    // until the account cache is flushed. Remove once CO-5033 is fixed.
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.FlushCacheRequest}`, {
      data: {
        Body: {
          FlushCacheRequest: {
            _jsns: 'urn:zimbraAdmin',
            cache: {type: 'account', allServers: '1'},
          },
        },
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}, authToken: [{}]},
        },
      },
    });
  }

  // The total quota the accounts of the COS inherit.
  async function setTotalQuota(cosName: string, bytes: number): Promise<void> {
    const id = await getCosIdByName(cosName);
    const response = await page.request.put(`${STORAGES_QUOTA_URL}/config/cos/${id}`, {
      headers: STORAGES_HEADERS,
      data: {limit: {type: 'limited', value: bytes}},
    });
    expect(response.ok(), `Setting the total quota of ${cosName} should succeed`).toBe(true);
  }

  async function getTotalQuota(cosName: string): Promise<CosTotalQuota> {
    const id = await getCosIdByName(cosName);
    const response = await page.request.get(`${STORAGES_QUOTA_URL}/cos/${id}`, {headers: STORAGES_HEADERS});
    expect(response.ok(), `Reading the total quota of ${cosName} should succeed`).toBe(true);
    const body = (await response.json()) as {computedLimit: CosTotalQuota};
    return body.computedLimit;
  }

  async function deleteTotalQuota(cosName: string): Promise<void> {
    const id = await getCosIdByName(cosName);
    await page.request.delete(`${STORAGES_QUOTA_URL}/config/cos/${id}`, {headers: STORAGES_HEADERS});
  }

  return {
    clearMailHostPool,
    createCos,
    deleteCos,
    enableCosToggle,
    getCosAttributes,
    getCosIdByName,
    getTotalQuota,
    setTotalQuota,
    deleteTotalQuota,
    saveToSentToggle: COS_TOGGLES.SaveToSent,
  };
}
