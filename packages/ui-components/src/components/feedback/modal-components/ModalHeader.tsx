/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import clsx from 'clsx';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '../../basic/button/button';
import { Tooltip } from '../../display/Tooltip';
import { Row } from '../../layout/Row';
import styles from './ModalHeader.module.css';

type ModalHeaderProps = {
  readonly centered?: boolean;
  readonly type?: 'default' | 'error';
  readonly title?: string | React.ReactElement;
  readonly showCloseIcon?: boolean;
  readonly onClose?: (event: React.MouseEvent | KeyboardEvent) => void;
  readonly closeIconTooltip?: string;
  /** Id set on the title, so that the modal can be named by it */
  readonly titleId?: string;
};

function ModalHeader({
  centered,
  onClose,
  showCloseIcon,
  title,
  type,
  closeIconTooltip,
  titleId,
}: ModalHeaderProps): React.JSX.Element {
  const { t } = useTranslation();
  return (
    <Row width="100%" padding={{ bottom: 'small' }}>
      <ds-text
        id={titleId}
        as="h2"
        className={clsx(styles.modalTitle, centered && styles.centered)}
        color={type === 'error' ? 'error' : undefined}
        size="medium"
        weight="bold"
      >
        {title}
      </ds-text>
      {showCloseIcon && onClose && (
        <Tooltip label={closeIconTooltip} disabled={!closeIconTooltip}>
          <Button
            icon="Close"
            size="large"
            aria-label={closeIconTooltip ?? t('label.close', 'Close')}
            onClick={onClose}
            type="ghost"
            color="text"
          />
        </Tooltip>
      )}
    </Row>
  );
}

export type { ModalHeaderProps };
export { ModalHeader };
