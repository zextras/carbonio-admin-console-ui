/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import type {
	QuotaNotificationContentOption,
	QuotaNotificationDraft,
	QuotaNotificationFieldErrors,
	QuotaNotificationIntervalChoice,
	QuotaNotificationSaveResult,
} from './quota-notification-draft';
import {
	getFirstInvalidQuotaNotificationField,
	getSavedQuotaNotification,
	isQuotaNotificationContentChanged,
	saveQuotaNotificationDraft,
	validateQuotaNotification,
} from './quota-notification-draft';
import type { QuotaNotificationField } from './quota-notification-validation';
import {
	QUOTA_NOTIFICATION_FIELD_MAX_LENGTH,
	truncateToCodePoints,
} from './quota-notification-validation';
import type { QuotaNotificationConfig, QuotaNotificationTarget } from './types';

type OpenCards = Partial<Record<QuotaNotificationContentOption, boolean>>;

type Params = {
	target: QuotaNotificationTarget;
	/** Id of the account or of the COS. */
	id: string | undefined;
	config: QuotaNotificationConfig | undefined;
};

export type QuotaNotificationState = QuotaNotificationDraft & {
	errors: QuotaNotificationFieldErrors;
	isDirty: boolean;
	isContentDirty: boolean;
	isIntervalDirty: boolean;
	/** The selected card is expanded, the other one collapsed, unless the admin toggled it. */
	isCardOpen: (option: QuotaNotificationContentOption) => boolean;
	toggleCard: (option: QuotaNotificationContentOption) => void;
	setOption: (option: QuotaNotificationContentOption) => void;
	setSubject: (value: string) => void;
	setBody: (value: string) => void;
	setInterval: (choice: QuotaNotificationIntervalChoice) => void;
	/** Validates the content when it is a changed custom message. Returns the first invalid field. */
	validate: () => QuotaNotificationField | null;
	/** Calls only the parts that changed. Never throws: failures are reported per part. */
	save: () => Promise<QuotaNotificationSaveResult>;
	reset: () => void;
};

export function useQuotaNotificationState({ target, id, config }: Params): QuotaNotificationState {
	const queryClient = useQueryClient();

	const [draftOverride, setDraftOverride] = useState<QuotaNotificationDraft | null>(null);
	const [errors, setErrors] = useState<QuotaNotificationFieldErrors>({});
	const [openCards, setOpenCards] = useState<OpenCards>({});
	const [prevKey, setPrevKey] = useState(`${target}:${id}`);

	const key = `${target}:${id}`;
	if (key !== prevKey) {
		// another account / COS: forget the draft of the previous one
		setPrevKey(key);
		setDraftOverride(null);
		setErrors({});
		setOpenCards({});
	}

	const saved = getSavedQuotaNotification(target, config);
	const draft = draftOverride ?? saved;

	const isContentDirty = isQuotaNotificationContentChanged(draft, saved);
	const isIntervalDirty = draft.interval !== saved.interval;

	function update(patch: Partial<QuotaNotificationDraft>): void {
		setDraftOverride((prev) => ({ ...(prev ?? saved), ...patch }));
	}

	function clearError(field: QuotaNotificationField): void {
		setErrors((prev) => ({ ...prev, [field]: undefined }));
	}

	function setOption(option: QuotaNotificationContentOption): void {
		update({ option });
		setOpenCards({});
		if (option === 'inherit') {
			setErrors({});
		}
	}

	function setSubject(value: string): void {
		update({ subject: truncateToCodePoints(value, QUOTA_NOTIFICATION_FIELD_MAX_LENGTH.subject) });
		clearError('subject');
	}

	function setBody(value: string): void {
		update({ body: truncateToCodePoints(value, QUOTA_NOTIFICATION_FIELD_MAX_LENGTH.body) });
		clearError('body');
	}

	function setInterval(choice: QuotaNotificationIntervalChoice): void {
		update({ interval: choice });
	}

	function isCardOpen(option: QuotaNotificationContentOption): boolean {
		return openCards[option] ?? draft.option === option;
	}

	function toggleCard(option: QuotaNotificationContentOption): void {
		setOpenCards((prev) => ({ ...prev, [option]: !(prev[option] ?? draft.option === option) }));
	}

	function validate(): QuotaNotificationField | null {
		const next = validateQuotaNotification(draft, saved);
		setErrors(next);
		const firstInvalid = getFirstInvalidQuotaNotificationField(next);
		if (firstInvalid) {
			setOpenCards((prev) => ({ ...prev, custom: true }));
		}
		return firstInvalid;
	}

	function reset(): void {
		setDraftOverride(null);
		setErrors({});
		setOpenCards({});
	}

	async function save(): Promise<QuotaNotificationSaveResult> {
		if (!id) {
			return { content: 'unchanged', interval: 'unchanged' };
		}
		const { result, fieldErrors } = await saveQuotaNotificationDraft({
			queryClient,
			target,
			id,
			draft,
			saved,
		});
		if (result.content === 'failed' || result.interval === 'failed') {
			setErrors(fieldErrors);
		} else {
			reset();
		}
		return result;
	}

	return {
		...draft,
		errors,
		isDirty: isContentDirty || isIntervalDirty,
		isContentDirty,
		isIntervalDirty,
		isCardOpen,
		toggleCard,
		setOption,
		setSubject,
		setBody,
		setInterval,
		validate,
		save,
		reset,
	};
}
