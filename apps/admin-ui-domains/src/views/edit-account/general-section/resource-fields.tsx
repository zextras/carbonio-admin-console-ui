/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useSelector } from '@tanstack/react-store';
import { LabeledValue, NumberInput, Select } from '@zextras/ui-components';
import { format, parse } from 'date-fns';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import {
  resolveSchedulePolicy,
  RESOURCE_TYPE,
  SCHEDULE_POLICY_TYPE,
  type SchedulePolicy,
  schedulePolicyAttrs,
  TRUE_FALSE,
} from '../../manage/resources/resource-constants';
import { useAccountForm, useSetAccountValues } from '../account-form-context';

type ResourceFormValues = Record<string, string | undefined>;

function formatCreationDate(timestamp: string | undefined): string {
  if (!timestamp) {
    return '--';
  }
  return format(parse(timestamp, 'yyyyMMddHHmmss.SSSX', new Date()), 'dd MMM yyyy | HH:mm');
}

function buildOptions(t: TFunction) {
  return {
    type: [
      { label: t('label.meeting_room', 'Meeting Room'), value: RESOURCE_TYPE.LOCATION },
      { label: t('label.equipment', 'Equipment'), value: RESOURCE_TYPE.EQUIPMENT },
    ],
    autoRefuse: [
      { label: t('label.yes', 'Yes'), value: TRUE_FALSE.TRUE },
      { label: t('label.no', 'No'), value: TRUE_FALSE.FALSE },
    ],
    policy: [
      {
        label: t(
          'label.auto_accept_auto_decline_on_conflict',
          'Automatic acceptance if available, automatic rejection in case of conflict',
        ),
        value: SCHEDULE_POLICY_TYPE.AUTO_ACCEPT,
      },
      {
        label: t(
          'label.manual_accept_auto_decline_on_conflict',
          'Handle acceptance, automatic rejection in case of conflict',
        ),
        value: SCHEDULE_POLICY_TYPE.MANUAL_ACCEPT,
      },
      {
        label: t('label.auto_accept_always', 'Automatic acceptance if available always'),
        value: SCHEDULE_POLICY_TYPE.AUTO_ACCEPT_ALWAYS,
      },
      {
        label: t('label.no_auto_accept_or_decline', 'No automatic acceptance if available always'),
        value: SCHEDULE_POLICY_TYPE.NO_AUTO_ACCEPT,
      },
    ],
  };
}

/** Calendar-resource settings shown at the top of GENERAL when the editor edits a resource. */
export const ResourceFields = () => {
  const [t] = useTranslation();
  const { form } = useAccountForm();
  const values = useSelector(form.store, (s) => s.values as ResourceFormValues);
  const setAccountValues = useSetAccountValues();
  const options = buildOptions(t);

  function setValues(next: Record<string, unknown>): void {
    setAccountValues((prev: ResourceFormValues) => ({ ...prev, ...next }));
  }

  const policy = resolveSchedulePolicy(
    values?.zimbraCalResAutoAcceptDecline,
    values?.zimbraCalResAutoDeclineIfBusy,
  );
  const selectedType =
    options.type.find((o) => o.value === values?.zimbraCalResType) ?? options.type[0];
  const selectedPolicy = options.policy.find((o) => o.value === policy) ?? options.policy[0];
  const selectedAutoRefuse =
    options.autoRefuse.find((o) => o.value === values?.zimbraCalResAutoDeclineRecurring) ??
    options.autoRefuse[1];

  return (
    <div className="w-full pl-sm">
      <div className="pt-lg">
        <ds-text as="h2" size="small" color="gray0" weight="bold">
          {t('label.resource', 'Resource')}
        </ds-text>
      </div>
      <div className="grid grid-cols-2 gap-x-md gap-y-lg pt-lg pl-lg">
        <Select
          items={options.type}
          label={t('label.type', 'Type')}
          selection={selectedType}
          onChange={(value) => setValues({ zimbraCalResType: value })}
        />
        <Select
          items={options.autoRefuse}
          label={t('label.auto_refuse', 'Auto-Refuse')}
          selection={selectedAutoRefuse}
          onChange={(value) => setValues({ zimbraCalResAutoDeclineRecurring: value })}
        />
        <div className="col-span-2">
          <Select
            items={options.policy}
            label={t('label.schedule_policy', 'Set Policy')}
            selection={selectedPolicy}
            onChange={(value) => setValues(schedulePolicyAttrs(value as SchedulePolicy))}
          />
        </div>
        <NumberInput
          label={t('label.maximum_conflict_allowed', 'Maximum Conflict Allowed')}
          value={values?.zimbraCalResMaxNumConflictsAllowed ?? ''}
          onChange={(value: string) => setValues({ zimbraCalResMaxNumConflictsAllowed: value })}
        />
        <NumberInput
          label={t('label.percentage_maximum_conflict_allowed', '% Maximum Conflict Allowed')}
          value={values?.zimbraCalResMaxPercentConflictsAllowed ?? ''}
          onChange={(value: string) => setValues({ zimbraCalResMaxPercentConflictsAllowed: value })}
        />
        <LabeledValue label={t('label.server', 'Server')} value={values?.zimbraMailHost} />
        <LabeledValue label={t('label.id_lbl', 'ID')} value={values?.zimbraId} />
        <LabeledValue
          label={t('label.creation_date', 'Creation Date')}
          value={formatCreationDate(values?.zimbraCreateTimestamp)}
        />
      </div>
    </div>
  );
};
