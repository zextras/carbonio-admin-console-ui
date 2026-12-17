/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import clsx from 'clsx';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { AnyColor } from '../../../types/utils';
import { Button } from '../../basic/button/button';
import { Tooltip } from '../../display/Tooltip';
import { Container } from '../../layout/Container';
import { Padding } from '../../layout/Padding';
import styles from './ModalFooter.module.css';

type ModalFooterProps = {
  /** Modal type */
  readonly type?: 'default' | 'error';
  /** Centered Modal */
  readonly centered?: boolean;
  /** Callback for main action */
  readonly onConfirm?: (event: React.MouseEvent<HTMLButtonElement> | KeyboardEvent) => void;
  /** Label for the Main action Button */
  readonly confirmLabel?: string;
  /** Disabled status for main action Button */
  readonly confirmDisabled?: boolean;
  /** Confirm tooltip label */
  readonly confirmTooltip?: string;
  /** BackgroundColor for the Main action Button */
  readonly confirmColor?: AnyColor;
  /** Callback for secondary action */
  readonly onSecondaryAction?: (event: React.MouseEvent<HTMLButtonElement> | KeyboardEvent) => void;
  /** Label for the Secondary action Button */
  readonly secondaryActionLabel?: string;
  /** Disabled status for secondary action Button */
  readonly secondaryActionDisabled?: boolean;
  /** Secondary action tooltip label */
  readonly secondaryActionTooltip?: string;
  /** Callback to close the Modal */
  readonly onClose?: (event: React.MouseEvent | KeyboardEvent) => void;
  /** Label for the Modal close Button */
  readonly dismissLabel?: string;
  /** Optional element to show in the footer of the Modal */
  readonly optionalFooter?: React.ReactElement;
  /** Prop to override the default footer buttons */
  readonly customFooter?: React.ReactElement;
  /** Label for dismiss button in the Error Modal */
  readonly errorActionLabel?: string;
  /** Action called on error dismiss button */
  readonly onErrorAction?: () => void;
};

type ModalFooterContentProps = Omit<ModalFooterProps, 'customFooter'>;

type SecondaryButtonProps = ModalFooterContentProps & { dismissAriaLabel: string };

function getSecondaryButton({
  type,
  onErrorAction,
  errorActionLabel,
  onSecondaryAction,
  secondaryActionLabel,
  secondaryActionDisabled,
  secondaryActionTooltip,
  dismissLabel,
  onClose,
  dismissAriaLabel,
}: SecondaryButtonProps): React.ReactNode {
  if (type === 'error' && onErrorAction) {
    return (
      <Button
        className={styles.dismissButton}
        onClick={onErrorAction}
        color="secondary"
        {...(errorActionLabel ? { label: errorActionLabel } : { 'aria-label': dismissAriaLabel })}
      />
    );
  }
  if (onSecondaryAction && secondaryActionLabel) {
    return (
      <Tooltip disabled={!secondaryActionTooltip} label={secondaryActionTooltip}>
        <Button
          className={styles.dismissButton}
          color="primary"
          type="outlined"
          onClick={onSecondaryAction}
          label={secondaryActionLabel}
          disabled={secondaryActionDisabled}
        />
      </Tooltip>
    );
  }
  if (dismissLabel && onClose) {
    return (
      <Button
        className={styles.dismissButton}
        color="secondary"
        onClick={onClose}
        label={dismissLabel}
      />
    );
  }
  return undefined;
}

function ModalFooterContent({
  type,
  centered,
  onConfirm,
  confirmLabel,
  confirmDisabled,
  confirmTooltip,
  confirmColor,
  onSecondaryAction,
  secondaryActionLabel,
  secondaryActionDisabled,
  onClose,
  dismissLabel,
  errorActionLabel,
  optionalFooter,
  onErrorAction,
  secondaryActionTooltip,
}: ModalFooterContentProps): React.JSX.Element {
  const { t } = useTranslation();
  const secondaryButton = getSecondaryButton({
    type,
    onErrorAction,
    errorActionLabel,
    onSecondaryAction,
    secondaryActionLabel,
    secondaryActionDisabled,
    secondaryActionTooltip,
    dismissLabel,
    onClose,
    dismissAriaLabel: t('label.dismiss', 'Dismiss'),
  });

  return (
    <>
      {optionalFooter && centered && (
        <Container
          className={styles.optionalFooterContainer}
          padding={{ bottom: 'large' }}
          orientation="horizontal"
          mainAlignment="flex-start"
        >
          {optionalFooter}
        </Container>
      )}
      <Container
        className={clsx(
          styles.buttonContainer,
          optionalFooter && !centered && styles.pushLeftFirstChild,
        )}
        orientation="horizontal"
        mainAlignment={centered ? 'center' : 'flex-end'}
      >
        {!centered && optionalFooter}
        {!centered && <Padding right="large" />}
        {secondaryButton}
        {(onConfirm || onClose) && (
          <Tooltip label={confirmTooltip} disabled={!confirmTooltip}>
            <Button
              className={styles.confirmButton}
              color={confirmColor}
              onClick={(onConfirm || onClose) as NonNullable<typeof onClose | typeof onConfirm>}
              {...(confirmLabel
                ? { label: confirmLabel }
                : { 'aria-label': t('label.confirm', 'Confirm') })}
              disabled={confirmDisabled}
            />
          </Tooltip>
        )}
      </Container>
    </>
  );
}

const ModalFooter = ({
  customFooter,
  ...modalFooterContentProps
}: ModalFooterProps): React.JSX.Element => (
  <Container
    orientation={modalFooterContentProps.centered ? 'vertical' : 'horizontal'}
    mainAlignment="flex-end"
    padding={{ top: 'large' }}
  >
    {customFooter ?? <ModalFooterContent {...modalFooterContentProps} />}
  </Container>
);

export type { ModalFooterContentProps, ModalFooterProps };
export { ModalFooter, ModalFooterContent };
