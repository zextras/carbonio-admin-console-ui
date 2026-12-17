/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
/// <reference types="vite/client" />

/**
 * Ratchet guard for dark mode: colours must come from theme tokens (theme.css), which carry
 * both a light and a dark value. A raw hex/rgb literal renders the same in both schemes.
 * Files that still contain raw colours are listed in RAW_COLOR_ALLOWLIST; the list may only
 * shrink — remove a file from it when you migrate it.
 */

/** Token sources and pre-theme shell styles that legitimately hold raw colours. */
const EXEMPT_FILES = new Set([
  'packages/ui-components/src/theme/theme.css',
  'packages/ui-components/src/theme/c6-tokens.css',
  'packages/ui-components/src/web-components/theme-figma.css',
  'apps/admin-ui-bootstrap/src/splash.css',
  'apps/admin-ui-bootstrap/src/index.css',
  'packages/ui-shared/src/index.css',
]);

const RAW_COLOR_ALLOWLIST: Array<string> = [
  'apps/admin-ui-backup/src/icons/outline/backup-outline.tsx',
  'apps/admin-ui-bootstrap/src/boot/splash.tsx',
  'apps/admin-ui-bootstrap/src/shell/shell-primary-bar.tsx',
  'apps/admin-ui-domains/src/views/details/domain-saml/saml-banner.tsx',
  'apps/admin-ui-domains/src/views/details/virtual-hosts-certificates/alert-banner.tsx',
  'apps/admin-ui-domains/src/views/edit-account/delegates-section/advanced-delegates-table.tsx',
  'apps/admin-ui-domains/src/views/edit-account/delegates-section/utils.tsx',
  'apps/admin-ui-domains/src/views/edit-account/general-section/sessions-table.tsx',
  'apps/admin-ui-domains/src/views/edit-account/parts/edit-account-quota-bar.tsx',
  'apps/admin-ui-domains/src/views/edit-account/security-section/otp-list.tsx',
  'apps/admin-ui-domains/src/views/edit-account/security-section/password-policies.tsx',
  'apps/admin-ui-domains/src/views/edit-account/signature-detail/signature-table.tsx',
  'apps/admin-ui-domains/src/views/global/global-administrators/administrators-empty-state.tsx',
  'apps/admin-ui-domains/src/views/global/global-quarantine/attachments-block.module.css',
  'apps/admin-ui-domains/src/views/global/global-quarantine/mail-message-renderer.tsx',
  'apps/admin-ui-domains/src/views/global/global-quarantine/message-list-table.tsx',
  'apps/admin-ui-domains/src/views/global/global-services/global-services.module.css',
  'apps/admin-ui-domains/src/views/manage/accounts/account-row.tsx',
  'apps/admin-ui-domains/src/views/manage/accounts/create-account/account-otp-section.tsx',
  'apps/admin-ui-domains/src/views/manage/accounts/create-account/create-account.module.css',
  'apps/admin-ui-domains/src/views/manage/accounts/manage-accounts.tsx',
  'apps/admin-ui-domains/src/views/manage/active-sync/active-sync.tsx',
  'apps/admin-ui-domains/src/views/manage/delegates/admin-accounts-table.tsx',
  'apps/admin-ui-domains/src/views/manage/mailing-list/create-mailing-list/create-summary-section.tsx',
  'apps/admin-ui-domains/src/views/manage/mailing-list/create-mailing-list/list-section.tsx',
  'apps/admin-ui-domains/src/views/manage/mailing-list/create-mailing-list/members-section.tsx',
  'apps/admin-ui-domains/src/views/manage/mailing-list/create-mailing-list/settings/owners-settings-section.tsx',
  'apps/admin-ui-domains/src/views/manage/mailing-list/create-mailing-list/settings/sending-options-section.tsx',
  'apps/admin-ui-domains/src/views/manage/mailing-list/distribution-list-table.tsx',
  'apps/admin-ui-domains/src/views/manage/mailing-list/edit-distribution-list/edit-distribution-list.tsx',
  'apps/admin-ui-domains/src/views/manage/resources/create-resource.tsx',
  'apps/admin-ui-domains/src/views/manage/resources/domain-resources.tsx',
  'apps/admin-ui-domains/src/views/manage/resources/resource-edit-detail-view.tsx',
  'apps/admin-ui-domains/src/views/manage/resources/send-invite-accounts.tsx',
  'apps/admin-ui-legalhold/src/views/legal-hold/restore/restore-account.tsx',
  'apps/admin-ui-mta/src/views/mta/post-screen-tuning/sections/blacklisting-section.tsx',
  'apps/admin-ui-mta/src/views/mta/stats/mta-stats-mail.tsx',
  'apps/admin-ui-mta/src/views/mta/stats/mta-stats.tsx',
  'apps/admin-ui-mta/src/views/mta/stats/sections/mail-queue-table.tsx',
  'apps/admin-ui-storage/src/views/data-volumes/create-volume/advanced-create-volume/create-volume.module.css',
  'apps/admin-ui-storage/src/views/data-volumes/modify-volume/modify-volume.module.css',
  'apps/admin-ui-storage/src/views/data-volumes/volume-error-details-modal.module.css',
  'apps/admin-ui-storage/src/views/data-volumes/volume-error-details-modal.tsx',
  'apps/admin-ui-storage/src/views/hsm/create-hsm-policy/hsm-policy-settings.tsx',
  'apps/admin-ui-storage/src/views/hsm/edit-hsm-policy/edit-hsm-policy-volumes-section.tsx',
  'apps/admin-ui-storage/src/views/hsm/edit-hsm-policy/edit-hsm-policy.tsx',
  'apps/admin-ui-storage/src/views/s3-connectors/delete-s3-connector-modal.module.css',
  'apps/admin-ui-storage/src/views/s3-connectors/parts/edit-s3-connector-usage-table.tsx',
  'apps/admin-ui-storage/src/views/s3-connectors/parts/verify/verify-error.module.css',
  'apps/admin-ui-storage/src/views/s3-connectors/parts/verify/verify-error.tsx',
  'apps/admin-ui-storage/src/views/s3-connectors/parts/verify/verify-progress.module.css',
  'apps/admin-ui-storage/src/views/s3-connectors/parts/verify/verify-success.module.css',
  'apps/admin-ui-storage/src/views/s3-connectors/parts/verify/verify-success.tsx',
  'apps/admin-ui-storage/src/views/s3-connectors/verify-changes-modal.module.css',
  'apps/admin-ui-subscription/src/views/subscription/activate-subscription.module.css',
  'apps/admin-ui-subscription/src/views/subscription/parts/activation/activation-error.module.css',
  'apps/admin-ui-subscription/src/views/subscription/parts/activation/activation-progress.module.css',
  'apps/admin-ui-subscription/src/views/subscription/parts/activation/activation-success.module.css',
  'apps/admin-ui-subscription/src/views/subscription/parts/cards/addons-card.module.css',
  'apps/admin-ui-subscription/src/views/subscription/parts/cards/card.module.css',
  'apps/admin-ui-subscription/src/views/subscription/parts/cards/edition-card.module.css',
  'apps/admin-ui-subscription/src/views/subscription/parts/modals/change-token-modal.module.css',
  'apps/admin-ui-subscription/src/views/subscription/parts/modals/deactivate-token-modal.module.css',
  'apps/admin-ui-subscription/src/views/subscription/parts/sections/sections.module.css',
  'apps/admin-ui-subscription/src/views/subscription/parts/trial-banner.module.css',
  'packages/test-utils/src/api-mocks/get-info-response-mock.ts',
  'packages/ui-components/src/components/basic/copy-to-clipboard-button/copy-to-clipboard-button.module.css',
  'packages/ui-components/src/components/custom/breadcrumb-menu.module.css',
  'packages/ui-components/src/components/custom/clickable-row-factory.module.css',
  'packages/ui-components/src/components/custom/horizontal-wizard-layout-v2.tsx',
  'packages/ui-components/src/components/custom/horizontal-wizard-layout.tsx',
  'packages/ui-components/src/components/custom/hoverable-row-factory.module.css',
  'packages/ui-components/src/components/custom/modal-overlay.module.css',
  'packages/ui-components/src/components/custom/page-header.module.css',
  'packages/ui-components/src/components/custom/paging.tsx',
  'packages/ui-components/src/components/display/Tooltip.module.css',
  'packages/ui-components/src/components/display/data-table/data-table.module.css',
  'packages/ui-components/src/components/display/data-table/row-ui/copy-cell.tsx',
  'packages/ui-components/src/components/display/status-badge/StatusBadge.module.css',
  'packages/ui-components/src/components/feedback/modal-components/ModalComponents.module.css',
  'packages/ui-components/src/components/inputs/combobox-input.module.css',
  'packages/ui-components/src/components/inputs/input-shell.module.css',
  'packages/ui-components/src/components/inputs/plain-switch.module.css',
  'packages/ui-components/src/web-components/icon-registry.ts',
];

const CSS_RAW_COLOR = /#[0-9a-f]{3,8}\b|rgba?\(\s*\d/i;
const TS_RAW_COLOR = /(['"`])#[0-9a-f]{3,8}\1|rgba?\(\s*\d/i;

/**
 * Every app/package source file as text, keyed by repo-relative path. Tests and type
 * declarations are excluded here; the glob is resolved at build time by Vite, so no Node APIs are needed.
 */
const SOURCES = import.meta.glob<string>(
  [
    '../../../../../apps/*/src/**/*.{css,ts,tsx}',
    '../../../../*/src/**/*.{css,ts,tsx}',
    '!**/tests/**',
    '!**/mocks/**',
    '!**/*.test.{ts,tsx}',
    '!**/*.d.ts',
    '!../../../../e2e/**',
  ],
  { query: '?raw', import: 'default', eager: true },
);

/** This test file's directory, repo-relative: glob keys are relative to it. */
const TEST_DIR = ['packages', 'ui-components', 'src', 'theme', 'tests'];

function toRepoPath(globKey: string): string {
  const segments = [...TEST_DIR];
  for (const part of globKey.split('/')) {
    if (part === '..') segments.pop();
    else if (part !== '.') segments.push(part);
  }
  return segments.join('/');
}

function hasRawColor(file: string, source: string): boolean {
  const pattern = file.endsWith('.css') ? CSS_RAW_COLOR : TS_RAW_COLOR;
  return source.split('\n').some((line) => pattern.test(line));
}

function filesWithRawColors(): Array<string> {
  return Object.entries(SOURCES)
    .map(([key, source]) => ({ file: toRepoPath(key), source }))
    .filter(({ file }) => !EXEMPT_FILES.has(file))
    .filter(({ file, source }) => hasRawColor(file, source))
    .map(({ file }) => file)
    .sort();
}

describe('raw colour ratchet', () => {
  const offenders = filesWithRawColors();

  it('no raw colours outside the allowlist', () => {
    const allowed = new Set(RAW_COLOR_ALLOWLIST);
    expect(offenders.filter((file) => !allowed.has(file))).toEqual([]);
  });

  it('allowlist has no stale entries', () => {
    const offending = new Set(offenders);
    expect(RAW_COLOR_ALLOWLIST.filter((file) => !offending.has(file))).toEqual([]);
  });
});
