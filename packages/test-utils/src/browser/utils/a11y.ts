/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import axe from 'axe-core';

/** WCAG 2.2 level A and AA, the target of the Admin UI. */
const WCAG_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

function describeViolation(violation: axe.Result): string {
  const targets = violation.nodes.map((node) => node.target.join(' ')).join(', ');
  return `${violation.id} (${violation.help}): ${targets}`;
}

/**
 * Runs axe on `context` against WCAG 2.2 A/AA and returns one line per violated rule, with its nodes.
 * Assert on the result in the test itself: Sonar (S2699) doesn't see an `expect` hidden in a helper.
 * `expect(await getA11yViolations(container)).toEqual([]);`
 *
 * Pass `{ include, exclude }` to leave out an element with a known, documented violation.
 * `options` is merged into the run options, e.g. to turn a rule off for a documented reason.
 */
export async function getA11yViolations(
  context: axe.ElementContext,
  options: axe.RunOptions = {},
): Promise<Array<string>> {
  const { violations } = await axe.run(context, {
    runOnly: { type: 'tag', values: WCAG_AA_TAGS },
    ...options,
  });

  return violations.map(describeViolation);
}
