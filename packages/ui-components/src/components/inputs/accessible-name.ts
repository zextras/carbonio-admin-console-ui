/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/** ReactNode minus the values that render nothing, so `label={undefined}` can't name a control. */
type VisibleNode = Exclude<React.ReactNode, null | undefined | boolean>;

type AriaNameKey = 'aria-label' | 'aria-labelledby';

type AriaName = Partial<Record<AriaNameKey, string>>;

/** One branch per ARIA naming prop, each making that prop required (distributes over `Key`). */
type RequiredAriaName<Key extends AriaNameKey> = Key extends AriaNameKey
  ? AriaName & Record<Key, string>
  : never;

/**
 * Props that require an accessible name: either the visible `Visible` prop, or one of
 * `aria-label` / `aria-labelledby` (and then no visible one).
 */
type Named<Visible extends string> =
  | (AriaName & Record<Visible, VisibleNode>)
  | (RequiredAriaName<AriaNameKey> & Partial<Record<Visible, undefined>>);

/**
 * A checkbox or radio must have an accessible name: a visible `label`, an `aria-label`
 * or an `aria-labelledby` (WCAG 4.1.2).
 */
export type ControlName = Named<'label'>;

/**
 * A radio group must have an accessible name: a visible `legend`, an `aria-label`
 * or an `aria-labelledby` (WCAG 1.3.1).
 */
export type GroupName = Named<'legend'>;
