/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useModuleCrumbMenu } from '@zextras/ui-shared';
import { sortBy } from 'lodash-es';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';

import styles from './breadcrumb-component.module.css';
import { BreadcrumbMenu } from './breadcrumb-menu';

type BreadcrumbItem = {
  label: string;
  path: string;
  homePath: string;
  segment: string;
};

export type CrumbMenuItem = {
  path: string;
  label: string;
};

export type BreadcrumbsProps = {
  crumbMenus?: Record<string, Array<CrumbMenuItem>>;
  crumbMenuHeaders?: Record<string, string>;
  nonNavigableSegments?: Array<string>;
  index: number;
  isLast: boolean;
  item: BreadcrumbItem;
};

export const BreadcrumbComponent = ({
  crumbMenus,
  crumbMenuHeaders,
  nonNavigableSegments,
  index,
  isLast,
  item,
}: Readonly<BreadcrumbsProps>) => {
  const [t] = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const crumbRef = useRef<HTMLLIElement>(null);
  const moduleMenu = useModuleCrumbMenu();
  const nonNavigableSet = new Set(nonNavigableSegments);

  const target = index === 0 ? item.homePath : item.path;
  const isModuleCrumb = index === 1;
  const rawMenu = isModuleCrumb && moduleMenu.length > 0 ? moduleMenu : crumbMenus?.[item.path];
  const menu = rawMenu ? sortBy(rawMenu, (m) => m.label.toLowerCase()) : undefined;
  const navigable = !isLast && !nonNavigableSet.has(item.segment);
  const interactive: React.HTMLAttributes<HTMLElement> = navigable
    ? {
        onClick: () => {
          void navigate(target);
        },
        onKeyDown: (e) => {
          if (e.key === 'Enter') void navigate(target);
        },
        role: 'link',
        tabIndex: 0,
        style: { cursor: 'pointer' },
      }
    : {};

  return (
    <li
      aria-current={isLast ? 'page' : undefined}
      className={styles.item}
      key={item.path}
      ref={crumbRef}
    >
      {index !== 0 && (
        <div aria-hidden="true" className={styles.separator}>
          <ds-text as="span" size="medium" weight="regular">
            &nbsp;/&nbsp;
          </ds-text>
        </div>
      )}
      <ds-text
        {...interactive}
        as="span"
        size="medium"
        weight="regular"
        className={navigable ? styles.label : styles.labelCurrent}
      >
        {item.label}
      </ds-text>
      {menu && menu.length > 0 && (
        <BreadcrumbMenu
          anchorRef={crumbRef}
          header={crumbMenuHeaders?.[item.path]}
          items={menu.map((menuItem) => ({
            id: menuItem.path,
            label: menuItem.label,
            onClick: () => navigate(menuItem.path),
            selected:
              location.pathname === menuItem.path ||
              location.pathname.startsWith(`${menuItem.path}/`),
          }))}
          placement="bottom-start"
          triggerLabel={t('label.show_sections', 'Show sections')}
        />
      )}
    </li>
  );
};
