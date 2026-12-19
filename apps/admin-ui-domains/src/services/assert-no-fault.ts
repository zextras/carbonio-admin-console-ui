/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

type SoapFaultEnvelope = {
	Body?: {
		Fault?: {
			Reason?: {
				Text?: string;
			};
		};
	};
};

export function assertNoFault(res: unknown, fallbackMessage: string): void {
	const envelope = res as SoapFaultEnvelope | null | undefined;
	if (envelope?.Body?.Fault) {
		throw new Error(envelope.Body.Fault.Reason?.Text ?? fallbackMessage);
	}
}

type BatchFaultResponse = {
	Fault?: Array<{ Reason?: { Text?: string } }>;
};

/**
 * A Batch runs every request even when one fails (onerror=continue) and
 * answers without a top-level Fault: the failed requests are Fault entries of
 * the BatchResponse. Throws the reason of the first one.
 */
export function assertNoBatchFault(res: unknown, fallbackMessage: string): void {
	const fault = (res as BatchFaultResponse | null | undefined)?.Fault?.[0];
	if (fault) {
		throw new Error(fault.Reason?.Text ?? fallbackMessage);
	}
}
