import {expect, type Page} from '@playwright/test';
import {SOAP_REQUESTS, SOAP_URL, adminAccount, getResponseBody} from './BaseAdminAPI';

const COS_TOGGLES = {
  SaveToSent: 'zimbraPrefSaveToSent',
} as const;

const TEST_COS = /autotest/i;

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

  // The COSes the tests create: every name has "Autotest" (createCos callers) or "autotest-cos-" (the create
  // wizard). Any other COS belongs to the server, e.g. the ones a seeder creates, and is never listed here.
  async function getTestCosIds(): Promise<Array<string>> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.SearchDirectoryRequest}`, {
      data: {
        Body: {
          SearchDirectoryRequest: {
            _jsns: 'urn:zimbraAdmin',
            limit: 500,
            offset: 0,
            sortBy: 'cn',
            sortAscending: '1',
            applyCos: 'false',
            applyConfig: 'false',
            attrs: 'cn,description',
            types: 'coses',
            query: {_content: ''},
          },
        },
        Header: {
          context: {
            _jsns: 'urn:zimbra',
            session: {type: 'admin', id: '33897', _content: '33897'},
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
    if (body.Body.SearchDirectoryResponse.cos) {
      return body.Body.SearchDirectoryResponse.cos
        .filter((cosItem: {name: string}) => TEST_COS.test(cosItem.name))
        .map((cosItem: {id: string}) => cosItem.id);
    }
    return [];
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

  // Deletes the test COSes an interrupted run left (one stopped before its afterEach hooks).
  async function deleteLeftoverTestCos() {
    const cosIds = await getTestCosIds();
    await Promise.all(cosIds.map((id) => deleteCosById(id)));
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

  return {
    clearMailHostPool,
    createCos,
    deleteCos,
    deleteLeftoverTestCos,
    enableCosToggle,
    getCosAttributes,
    saveToSentToggle: COS_TOGGLES.SaveToSent,
  };
}
