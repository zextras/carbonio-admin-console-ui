/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { describe, expect, it } from 'vitest';

import {
	countCodePoints,
	findUnknownPlaceholder,
	getQuotaNotificationCounter,
	normalizeLineBreaks,
	truncateToCodePoints,
	validateBody,
	validateSubject,
} from '../quota-notification-validation';

describe('countCodePoints', () => {
	it('counts code points, not UTF-16 units', () => {
		expect('😀').toHaveLength(2);
		expect(countCodePoints('😀')).toBe(1);
		expect(countCodePoints('ab😀')).toBe(3);
	});

	it('counts CJK and Cyrillic characters once each', () => {
		expect(countCodePoints('你好世界')).toBe(4);
		expect(countCodePoints('Привет')).toBe(6);
	});

	it('counts after NFC normalization', () => {
		const decomposed = 'é';
		expect(decomposed).toHaveLength(2);
		expect(countCodePoints(decomposed)).toBe(1);
	});
});

describe('truncateToCodePoints', () => {
	it('returns the same text when it fits', () => {
		expect(truncateToCodePoints('abc', 3)).toBe('abc');
	});

	it('cuts on code point boundaries without splitting surrogate pairs', () => {
		expect(truncateToCodePoints('a😀b😀', 3)).toBe('a😀b');
	});
});

describe('normalizeLineBreaks', () => {
	it('converts CRLF and lone CR to LF', () => {
		expect(normalizeLineBreaks('a\r\nb\rc\nd')).toBe('a\nb\nc\nd');
	});
});

describe('findUnknownPlaceholder', () => {
	it('accepts the four known placeholders, also repeated', () => {
		expect(
			findUnknownPlaceholder('{{usedQuota}} {{totalQuota}} {{displayName}} {{emailAddress}} {{emailAddress}}'),
		).toBeUndefined();
	});

	it.each([
		'{{ displayName }}',
		'{{DisplayName}}',
		'{{foo}}',
		'{{}}',
		'{{email}}',
		'{{quotaLimit}}',
	])(
		'rejects %s',
		(value) => {
			expect(findUnknownPlaceholder(`Hi ${value}`)).toBe(value);
		},
	);

	it('keeps a lone {{ or }} as text', () => {
		expect(findUnknownPlaceholder('open {{ here')).toBeUndefined();
		expect(findUnknownPlaceholder('close }} there')).toBeUndefined();
		expect(findUnknownPlaceholder('a { b } c')).toBeUndefined();
	});
});

describe('validateSubject', () => {
	it('requires a non-empty value after trim', () => {
		expect(validateSubject('')).toEqual({ code: 'REQUIRED' });
		expect(validateSubject('   ')).toEqual({ code: 'REQUIRED' });
	});

	it('accepts exactly 150 characters and rejects 151', () => {
		expect(validateSubject('a'.repeat(150))).toBeNull();
		expect(validateSubject('a'.repeat(151))).toEqual({ code: 'TOO_LONG' });
	});

	it('counts emoji as one character against the limit', () => {
		expect(validateSubject('😀'.repeat(150))).toBeNull();
		expect(validateSubject('😀'.repeat(151))).toEqual({ code: 'TOO_LONG' });
	});

	it.each([
		['\n', 'U+000A'],
		['\t', 'U+0009'],
		['\r', 'U+000D'],
		['\u007f', 'U+007F'],
		['\u0085', 'U+0085'],
		['\u2028', 'U+2028'],
		['\u202e', 'U+202E'],
		['\u2066', 'U+2066'],
		['\u200b', 'U+200B'],
		['\ufeff', 'U+FEFF'],
		['\ud800', 'U+D800'],
	])('rejects the forbidden character %j', (char, detail) => {
		expect(validateSubject(`a${char}b`)).toEqual({ code: 'FORBIDDEN_CHARACTER', detail });
	});

	it('allows ZWJ and ZWNJ, needed for emoji and Indic scripts', () => {
		expect(validateSubject('👨‍👩‍👧 a‌b')).toBeNull();
	});

	it('rejects unknown placeholders', () => {
		expect(validateSubject('Hi {{dispalyName}}')).toEqual({
			code: 'UNKNOWN_PLACEHOLDER',
			detail: '{{dispalyName}}',
		});
	});
});

describe('validateBody', () => {
	it('requires a non-empty value after trim', () => {
		expect(validateBody(' \n ')).toEqual({ code: 'REQUIRED' });
	});

	it('accepts exactly 2000 characters and rejects 2001', () => {
		expect(validateBody('a'.repeat(2000))).toBeNull();
		expect(validateBody('a'.repeat(2001))).toEqual({ code: 'TOO_LONG' });
	});

	it('allows LF and TAB and converts CRLF before validating', () => {
		expect(validateBody('line 1\n\tline 2\r\nline 3\rline 4')).toBeNull();
	});

	it('still rejects other control characters', () => {
		expect(validateBody('a\u0000b')).toEqual({ code: 'FORBIDDEN_CHARACTER', detail: 'U+0000' });
		expect(validateBody('a b')).toEqual({ code: 'FORBIDDEN_CHARACTER', detail: 'U+2029' });
	});

	it('rejects unknown placeholders', () => {
		expect(validateBody('Hello {{foo}}')).toEqual({
			code: 'UNKNOWN_PLACEHOLDER',
			detail: '{{foo}}',
		});
	});
});

describe('getQuotaNotificationCounter', () => {
	it('is hidden below 90% of the limit', () => {
		expect(getQuotaNotificationCounter('a'.repeat(134), 150)).toMatchObject({
			count: 134,
			isVisible: false,
			isAtLimit: false,
		});
	});

	it('is visible from 90% of the limit', () => {
		expect(getQuotaNotificationCounter('a'.repeat(135), 150)).toMatchObject({
			isVisible: true,
			isAtLimit: false,
		});
		expect(getQuotaNotificationCounter('a'.repeat(1800), 2000).isVisible).toBe(true);
	});

	it('flags the limit', () => {
		expect(getQuotaNotificationCounter('a'.repeat(150), 150).isAtLimit).toBe(true);
	});
});

/**
 * Edge cases of the rules agreed with the backend (spec sections 5 and 6). The backend checks the
 * same rules with `quota-notification-content-cases.json` (carbonio-storages in carbonio-advanced),
 * a file that is not copied here: when the rules change, run those cases against these validators.
 */
describe('agreed edge cases', () => {
	describe('blank is whitespace as in JS trim', () => {
		it.each([
			['NBSP', '\u00a0'],
			['BOM', '\ufeff'],
			['ideographic space', '\u3000'],
			['line separator', '\u2028'],
			['Unicode spaces', '\u1680\u2000\u2007\u200a\u202f\u205f'],
		])('treats a subject made only of %s as required', (_name, value) => {
			expect(validateSubject(value)).toEqual({ code: 'REQUIRED' });
		});

		it('treats a body made only of line breaks and tabs as required', () => {
			expect(validateBody('\n\t\r\n')).toEqual({ code: 'REQUIRED' });
		});

		it('does not treat the information separator U+001C as whitespace', () => {
			expect(validateSubject('\u001c')).toEqual({
				code: 'FORBIDDEN_CHARACTER',
				detail: 'U+001C',
			});
		});
	});

	describe('normalization', () => {
		it('composes with NFC', () => {
			expect(countCodePoints('Gia\u0300')).toBe(3);
		});

		it('never applies NFKC: a ligature and a circled digit stay one character each', () => {
			// NFC: ligature, l, e, space, circled digit = 5. NFKC would expand them to 6.
			expect(countCodePoints('\ufb01le \u2460')).toBe(5);
		});

		it('counts CRLF as one character in the body', () => {
			expect(validateBody('a\r\n'.repeat(1000))).toBeNull();
			expect(validateBody('a\r\n'.repeat(1001))).toEqual({ code: 'TOO_LONG' });
		});
	});

	describe('characters', () => {
		it.each([
			['NEL', '\u0085'],
			['bidi override', 'invoice\u202egpj.exe'],
			['bidi isolate', 'a\u2066b'],
			['word joiner', 'a\u2060b'],
			['BOM inside the text', 'a\ufeffb'],
		])('rejects %s in the subject', (_name, value) => {
			expect(validateSubject(value)?.code).toBe('FORBIDDEN_CHARACTER');
		});

		it('rejects the vertical tab and the line separator in the body', () => {
			expect(validateBody('a\u000bb')).toEqual({ code: 'FORBIDDEN_CHARACTER', detail: 'U+000B' });
			expect(validateBody('a\u2028b')).toEqual({ code: 'FORBIDDEN_CHARACTER', detail: 'U+2028' });
		});

		it('reports the first forbidden character', () => {
			expect(validateSubject('a\u202eb\nc')).toEqual({
				code: 'FORBIDDEN_CHARACTER',
				detail: 'U+202E',
			});
		});

		it('allows LRM, RLM, ALM and a NBSP inside the text', () => {
			expect(validateSubject('a\u200eb\u200fc\u061cd')).toBeNull();
			expect(validateSubject('Ciao\u00a0Mario')).toBeNull();
		});
	});

	describe('placeholders', () => {
		it('rejects any pair, also when it spans words', () => {
			expect(validateBody('50% {{ off, done }} now')).toEqual({
				code: 'UNKNOWN_PLACEHOLDER',
				detail: '{{ off, done }}',
			});
		});

		it('reports the first of several unknown placeholders', () => {
			expect(validateBody('{{foo}} {{bar}} {{foo}} {{emailAddress}}')).toEqual({
				code: 'UNKNOWN_PLACEHOLDER',
				detail: '{{foo}}',
			});
		});

		it('finds the known placeholder inside triple braces', () => {
			expect(validateBody('{{{emailAddress}}}')).toBeNull();
		});

		it('keeps a lone {{ or }} as text', () => {
			expect(validateBody('a {{ b')).toBeNull();
			expect(validateBody('a }} b')).toBeNull();
		});
	});

	it('reports the length first when a field has several errors', () => {
		expect(validateSubject(`{{foo}}\n${'a'.repeat(143)}`)).toEqual({ code: 'TOO_LONG' });
	});

	it('accepts the Carbonio default text', () => {
		expect(validateSubject('Your storage is almost full')).toBeNull();
		expect(
			validateBody(
				"You've used 80% of your storage quota\n\nConsider deleting large items such as emails, files, or chat attachments. If you need more space, contact your administrator to increase your storage limit.",
			),
		).toBeNull();
	});
});
