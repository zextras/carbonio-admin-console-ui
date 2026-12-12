/*
 * SPDX-FileCopyrightText: 2023 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import React, { useEffect, useRef } from 'react';

import styles from './modal-overlay.module.css';

type ModalOverlayProps = {
  open: boolean;
  /** Accessible name of the dialog: the title of what it shows */
  label: string;
  maxWidth?: string;
  children?: React.ReactNode;
};

export const ModalOverlay = ({ children, open, label, maxWidth }: ModalOverlayProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      const defaultOverflowY = document.body.style.overflowY;
      document.body.style.overflowY = 'hidden';
      return (): void => {
        document.body.style.overflowY = defaultOverflowY;
      };
    }
    return (): void => undefined;
  }, [open]);

  return (
    <div className={styles.overlayContainer}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={styles.subOverlayContainer}
        style={
          maxWidth ? ({ '--modal-overlay-max-width': maxWidth } as React.CSSProperties) : undefined
        }
      >
        {children}
      </div>
    </div>
  );
};
