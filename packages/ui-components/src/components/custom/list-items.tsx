/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { type JSX } from 'react';

import { List } from '../display/List/List';
import { ListItem } from '../display/ListItem';
import { Container } from '../layout/Container';
import { Padding } from '../layout/Padding';
import styles from './list-items.module.css';

type ListItemType = {
  id: string;
  name: string;
  isSelected: boolean;
  background?: string;
};

type ListItemsProps = {
  /** Accessible name of the group: the title of the section the items belong to */
  label: string;
  items: Array<ListItemType>;
  selectedOperationItem: string | null;
  setSelectedOperationItem: (id: string) => void;
};

export const ListItems = ({
  label,
  items,
  selectedOperationItem,
  setSelectedOperationItem,
}: ListItemsProps) => {
  return (
    <Container
      role="group"
      aria-label={label}
      crossAlignment="flex-start"
      mainAlignment="flex-start"
      height="auto"
    >
      <List>
        {items.map((item) => (
          <ListItem
            active={item?.id === selectedOperationItem}
            selected={item?.isSelected}
            background={item?.background}
            key={item?.id}
          >
            {(visible: boolean): JSX.Element =>
              visible ? (
                // An unavailable item is a disabled button, not a button that ignores clicks,
                // so it does not look actionable to users, assistive tech or tests.
                <button
                  type="button"
                  className={styles.item}
                  disabled={!item?.isSelected}
                  onClick={() => setSelectedOperationItem(item.id)}
                  // List cancels Enter keydowns (preventDefault) for its own shortcuts, which also
                  // cancels the native button activation: handle Enter here.
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      setSelectedOperationItem(item.id);
                    }
                  }}
                  aria-current={item?.id === selectedOperationItem ? 'true' : undefined}
                >
                  <Container
                    padding={{ all: 'small' }}
                    orientation="horizontal"
                    mainAlignment="flex-start"
                  >
                    <Padding horizontal="small">
                      <ds-text
                        as="span"
                        color="gray0"
                        weight={item?.id === selectedOperationItem ? 'bold' : 'regular'}
                        style={item?.isSelected ? { opacity: '1' } : { opacity: '0.5' }}
                      >
                        {item.name}
                      </ds-text>
                    </Padding>
                  </Container>
                  <ds-divider color="gray3"></ds-divider>
                </button>
              ) : (
                <div style={{ height: '4rem' }} />
              )
            }
          </ListItem>
        ))}
      </List>
    </Container>
  );
};

export { type ListItemsProps,type ListItemType };
