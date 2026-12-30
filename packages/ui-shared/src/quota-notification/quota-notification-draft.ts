/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { QueryClient } from '@tanstack/react-query';

import { QUOTA_NOTIFICATION_DEFAULT_INTERVAL } from './constants';
import {
	deleteQuotaNotificationContent,
	deleteQuotaNotificationInterval,
	putQuotaNotificationContent,
	putQuotaNotificationInterval,
	QuotaNotificationApiError,
} from './quota-notification-service';
import type {
	QuotaNotificationField,
	QuotaNotificationValidationError,
} from './quota-notification-validation';
import { validateBody, validateSubject } from './quota-notification-validation';
import type {
	QuotaNotificationConfig,
	QuotaNotificationErrorCode,
	QuotaNotificationFieldError,
	QuotaNotificationIntervalDays,
	QuotaNotificationTarget,
} from './types';
import { quotaNotificationQueryKey } from './use-quota-notification-config';

/**
 * `inherit` means: no override on this target. On a COS it is the Carbonio default text,
 * on an account it is the text of its COS (or the Carbonio default if the COS has no override).
 */
export type QuotaNotificationContentOption = 'inherit' | 'custom';

/** On a COS the interval is always a number: there is no "inherit" entry in its select. */
export type QuotaNotificationIntervalChoice = 'inherit' | QuotaNotificationIntervalDays;

/** What the admin edits. */
export type QuotaNotificationDraft = {
	option: QuotaNotificationContentOption;
	subject: string;
	body: string;
	interval: QuotaNotificationIntervalChoice;
};

export type QuotaNotificationFieldErrors = Partial<
	Record<QuotaNotificationField, QuotaNotificationValidationError>
>;

export type QuotaNotificationPartResult = 'unchanged' | 'saved' | 'failed';

export type QuotaNotificationSaveResult = {
	content: QuotaNotificationPartResult;
	interval: QuotaNotificationPartResult;
	/** Set when the backend rejected a field of the content: the UI must focus it. */
	focusField?: QuotaNotificationField;
	/**
	 * True when something failed and every failed part was refused with 403: the admin has no right
	 * on the target. Unlike a transient failure, it says nothing about the other changes of the form.
	 */
	forbidden?: boolean;
};

/** The settings stored on the target, in the shape the admin edits. */
export function getSavedQuotaNotification(
	target: QuotaNotificationTarget,
	config: QuotaNotificationConfig | undefined,
): QuotaNotificationDraft {
	const defaultInterval = target === 'cos' ? QUOTA_NOTIFICATION_DEFAULT_INTERVAL : 'inherit';
	if (!config) {
		return { option: 'inherit', subject: '', body: '', interval: defaultInterval };
	}
	const ownSourceType = target === 'accounts' ? 'ACCOUNT' : 'COS';
	const hasContentOverride = config.content.source.type === ownSourceType;
	const hasIntervalOverride = config.interval.source.type === ownSourceType;
	const showsOwnInterval = hasIntervalOverride || target === 'cos';
	return {
		option: hasContentOverride ? 'custom' : 'inherit',
		subject: hasContentOverride ? config.content.subject : '',
		body: hasContentOverride ? config.content.body : '',
		interval: showsOwnInterval
			? (config.interval.days as QuotaNotificationIntervalDays)
			: defaultInterval,
	};
}

export function isQuotaNotificationContentChanged(
	draft: QuotaNotificationDraft,
	saved: QuotaNotificationDraft,
): boolean {
	if (draft.option !== saved.option) {
		return true;
	}
	return (
		draft.option === 'custom' && (draft.subject !== saved.subject || draft.body !== saved.body)
	);
}

export function isQuotaNotificationChanged(
	draft: QuotaNotificationDraft,
	saved: QuotaNotificationDraft,
): boolean {
	return isQuotaNotificationContentChanged(draft, saved) || draft.interval !== saved.interval;
}

/** The invalid fields of a changed custom message: a message already stored is not checked. */
export function validateQuotaNotification(
	draft: QuotaNotificationDraft,
	saved: QuotaNotificationDraft,
): QuotaNotificationFieldErrors {
	if (draft.option !== 'custom' || !isQuotaNotificationContentChanged(draft, saved)) {
		return {};
	}
	const subject = validateSubject(draft.subject);
	const body = validateBody(draft.body);
	return { ...(subject ? { subject } : {}), ...(body ? { body } : {}) };
}

export function getFirstInvalidQuotaNotificationField(
	errors: QuotaNotificationFieldErrors,
): QuotaNotificationField | null {
	if (errors.subject) {
		return 'subject';
	}
	return errors.body ? 'body' : null;
}

/** The codes that say something about the text, the only ones shown under a field. */
const TEXT_ERROR_CODES: ReadonlySet<QuotaNotificationErrorCode> = new Set([
	'REQUIRED',
	'TOO_LONG',
	'FORBIDDEN_CHARACTER',
	'UNKNOWN_PLACEHOLDER',
]);

/**
 * The backend lists every error of a field (too long, forbidden character, then one per unknown
 * placeholder). Like the client validation, show the first one.
 */
function mapServerErrors(
	errors: ReadonlyArray<QuotaNotificationFieldError>,
): QuotaNotificationFieldErrors {
	const textErrors = errors.filter(({ code }) => TEXT_ERROR_CODES.has(code));
	const subject = textErrors.find(({ field }) => field === 'content.subject');
	const body = textErrors.find(({ field }) => field === 'content.body');
	return {
		...(subject ? { subject: { code: subject.code, detail: subject.detail } } : {}),
		...(body ? { body: { code: body.code, detail: body.detail } } : {}),
	};
}

const HTTP_FORBIDDEN = 403;

function isForbiddenError(error: unknown): boolean {
	return error instanceof QuotaNotificationApiError && error.status === HTTP_FORBIDDEN;
}

type PartOutcome = { state: QuotaNotificationPartResult; error?: unknown };

async function savePart(isChanged: boolean, action: () => Promise<void>): Promise<PartOutcome> {
	if (!isChanged) {
		return { state: 'unchanged' };
	}
	try {
		await action();
		return { state: 'saved' };
	} catch (error) {
		return { state: 'failed', error };
	}
}

type SaveParams = {
	queryClient: QueryClient;
	target: QuotaNotificationTarget;
	/** Id of the account or of the COS. */
	id: string;
	draft: QuotaNotificationDraft;
	saved: QuotaNotificationDraft;
};

type SaveOutcome = {
	result: QuotaNotificationSaveResult;
	/** What the backend rejected, by field. */
	fieldErrors: QuotaNotificationFieldErrors;
};

/** Calls only the parts that changed. Never throws: failures are reported per part. */
export async function saveQuotaNotificationDraft({
	queryClient,
	target,
	id,
	draft,
	saved,
}: SaveParams): Promise<SaveOutcome> {
	const { option, subject, body, interval: days } = draft;
	const content = await savePart(isQuotaNotificationContentChanged(draft, saved), () =>
		option === 'custom'
			? putQuotaNotificationContent(target, id, { subject, body })
			: deleteQuotaNotificationContent(target, id),
	);
	const interval = await savePart(days !== saved.interval, () =>
		days === 'inherit'
			? deleteQuotaNotificationInterval(target, id)
			: putQuotaNotificationInterval(target, id, days),
	);

	const outcomes = [content, interval];
	const failures = outcomes.filter(({ state }) => state === 'failed');
	const isForbidden = failures.length > 0 && failures.every(({ error }) => isForbiddenError(error));
	const fieldErrors =
		content.error instanceof QuotaNotificationApiError ? mapServerErrors(content.error.errors) : {};
	const focusField = getFirstInvalidQuotaNotificationField(fieldErrors);

	if (outcomes.some(({ state }) => state === 'saved')) {
		await queryClient.invalidateQueries({ queryKey: quotaNotificationQueryKey(target, id) });
	}
	return {
		result: {
			content: content.state,
			interval: interval.state,
			...(focusField ? { focusField } : {}),
			...(isForbidden ? { forbidden: true } : {}),
		},
		fieldErrors,
	};
}
