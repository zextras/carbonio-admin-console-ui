import {expect, type Page} from '@playwright/test';
import projectsData from '../../../TestData/PlaywrightProjectsData.json';
import type {Server} from '../../../TestsLogic/fixtures';
import {adminCookieSecure, adminToken} from '../../../TestsLogic/sessions';
import {accountApi} from './AccountAPI';
import {SOAP_REQUESTS, SOAP_URL, adminAccount, baseAdminApi, getResponseBody} from './BaseAdminAPI';

export function deleteAdminApi(page: Page, server: Server) {
  const admin = adminAccount(server.domain);

  const accounts = accountApi(page, server.domain);

  const base = baseAdminApi(page, server.domain);

  async function deleteDomain(id: string) {
    console.log('API: Attempting to delete domain with ID:', id);
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.DeleteDomainRequest}`, {
      data: {
        Body: {DeleteDomainRequest: {_jsns: 'urn:zimbraAdmin', id, force: true}},
        Header: {
          context: {
            _jsns: 'urn:zimbra',
            session: {type: 'admin', id: '35491', _content: '35491'},
            account: {by: 'name', _content: admin},
            userAgent: {
              name: 'CarbonioWebClient - Chrome 140.0.0.0 (Windows)',
              version: '25.12.0_ZEXTRAS_202509 carbonio 20250911-1208 FOSS',
            },
          },
        },
      },
    });
    console.log('API: Delete domain response status:', response.status());
    if (!response.ok()) {
      console.error('API: Delete domain failed with status:', response.status());
      const responseText = await response.text();
      console.error('API: Delete domain response body:', responseText);
    } else {
      console.log('API: Domain deleted successfully:', id);
    }
  }

  // Fails if the server does not delete an account, so a test never leaves one behind unnoticed.
  async function deleteAccount(accountIds: Array<string>) {
    for (const id of accountIds) {
      const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.DeleteAccountRequest}`, {
        timeout: 60000,
        data: {
          Body: {DeleteAccountRequest: {_jsns: 'urn:zimbraAdmin', id}},
          Header: {
            context: {
              _jsns: 'urn:zimbra',
              session: {type: 'admin', id: '34004', _content: '34004'},
              account: {by: 'name', _content: admin},
              userAgent: {
                name: 'CarbonioWebClient - Chrome 140.0.0.0 (Windows)',
                version: '25.12.0_ZEXTRAS_202509 carbonio 20250911-1208 FOSS',
              },
            },
          },
        },
      });
      const body = await getResponseBody(response);
      expect(body.Body?.Fault, `DeleteAccountRequest for ${id} should not return a SOAP Fault`).toBeUndefined();
      expect(response.ok(), `DeleteAccountRequest for ${id} should succeed`).toBe(true);
    }
  }

  async function deleteCalendarResource(id: string | undefined) {
    if (!id) {
      return;
    }
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.DeleteCalendarResourceRequest}`, {
      data: {
        Body: {DeleteCalendarResourceRequest: {_jsns: 'urn:zimbraAdmin', id}},
        Header: {context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}}},
      },
    });
  }

  async function deleteDistributionList(id: string | undefined) {
    if (!id) {
      return;
    }
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.DeleteDistributionListRequest}`, {
      data: {
        Body: {DeleteDistributionListRequest: {_jsns: 'urn:zimbraAdmin', id}},
        Header: {context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}}},
      },
    });
  }

  // Initialising a domain for delegated admins creates distribution lists in it (__domain_admins,
  // __users_admins, __delegated_admins, ...). A domain that still has any cannot be deleted
  // ("domain not empty"), so every list of the test domain is deleted first.
  async function deleteDistributionLists(domainName: string) {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.SearchDirectoryRequest}`, {
      data: {
        Body: {
          SearchDirectoryRequest: {
            _jsns: 'urn:zimbraAdmin',
            domain: domainName,
            types: 'distributionlists',
            limit: 100,
            offset: 0,
            attrs: 'zimbraId',
          },
        },
        Header: {context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}}},
      },
    });
    expect(
      response.ok(),
      `Listing the distribution lists of ${domainName} should succeed: ${response.status()} ${(await response.text()).slice(0, 300)}`,
    ).toBeTruthy();
    const lists: Array<{id: string; name: string}> = (await response.json()).Body.SearchDirectoryResponse?.dl ?? [];
    for (const list of lists) {
      await deleteDistributionList(list.id);
    }
    console.log(`Deleted ${lists.length} distribution lists of ${domainName}`);
  }

  // The API calls use the page's cookies. A test can change them by logging in as another
  // account (ATC02-06-07 logs in as a delegated admin), so log in again as the full admin and
  // put its cookie back. The login page also sets ZX_AUTH_TOKEN, which the server uses before
  // ZM_ADMIN_AUTH_TOKEN: left in place, the calls run as the delegated admin, who can see its
  // own domain but whose token dies when its account is deleted ("auth credentials have expired").
  async function restoreAdminSession(): Promise<void> {
    const authToken = await adminToken(server, {
      login: admin,
      password: projectsData.adminUsers.zextras.password,
    });
    await page.context().clearCookies({name: /^(ZM_ADMIN_AUTH_TOKEN|ZX_AUTH_TOKEN)$/});
    await page.context().addCookies([
      {
        name: 'ZM_ADMIN_AUTH_TOKEN',
        value: authToken,
        url: server.adminUiUrl,
        secure: adminCookieSecure(server),
        httpOnly: true,
      },
    ]);
  }

  // Deletes a domain that a test created: its accounts, its distribution lists, then the
  // domain, and waits until the domain list no longer has it. Does nothing if the
  // domain does not exist (the test failed before creating it).
  async function deleteTestDomain(domainName: string): Promise<void> {
    await restoreAdminSession();
    const hasDomain = async () => (await accounts.getAdminNames()).some((item) => item.name === domainName);
    const domain = (await accounts.getAdminNames()).find((item) => item.name === domainName);
    if (!domain) {
      return;
    }
    const accountIds = await accounts.getAccountIds(domainName);
    if (accountIds.length > 0) {
      await deleteAccount(accountIds);
    }
    await deleteDistributionLists(domainName);
    await deleteDomain(domain.id);
    await expect.poll(hasDomain, {message: `Domain ${domainName} should be deleted`, timeout: 15_000}).toBe(false);
  }

  async function deleteDomainQuota(domainName: string = server.domain): Promise<void> {
    const domainId = await base.getDomainId(domainName);
    await page.request.delete(`/services/storages/admin/quota/config/domains/${domainId}`, {timeout: 60000});
  }

  return {
    deleteAccount,
    deleteCalendarResource,
    deleteDistributionList,
    deleteTestDomain,
    deleteDomainQuota,
  };
}
