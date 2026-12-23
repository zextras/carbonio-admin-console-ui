/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { act, fireEvent, render, screen } from '@testing-library/react';
import { type CreateSnackbarFnArgs } from '@zextras/ui-shared';
import { useContext } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Snackbar } from '../../feedback/snackbar/snackbar';
import { SnackbarManager, SnackbarManagerContext } from '../snackbar-manager';

type TriggerProps = {
  args: CreateSnackbarFnArgs;
  onCreated?: (close: () => void) => void;
};

const Trigger = ({ args, onCreated }: TriggerProps) => {
  const createSnackbar = useContext(SnackbarManagerContext);
  return (
    <button
      type="button"
      onClick={() => {
        const close = createSnackbar?.(args);
        if (close) {
          onCreated?.(close);
        }
      }}
    >
      Show {args.label}
    </button>
  );
};

function renderManager(triggers: Array<TriggerProps>) {
  return render(
    <SnackbarManager>
      {triggers.map((trigger) => (
        <Trigger key={String(trigger.args.label)} {...trigger} />
      ))}
    </SnackbarManager>,
  );
}

describe('SnackbarManager', () => {
  it('runs the action and removes the snackbar when the action is clicked', () => {
    const onClick = vi.fn();
    renderManager([{ args: { label: 'Saved', action: { label: 'Undo', onClick } } }]);

    fireEvent.click(screen.getByRole('button', { name: 'Show Saved' }));
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Saved')).toBeNull();
  });

  it('replaces the visible snackbar with a new one', () => {
    renderManager([{ args: { label: 'First' } }, { args: { label: 'Second' } }]);

    fireEvent.click(screen.getByRole('button', { name: 'Show First' }));
    fireEvent.click(screen.getByRole('button', { name: 'Show Second' }));

    expect(screen.queryByText('First')).toBeNull();
    expect(screen.getByText('Second')).toBeTruthy();
  });

  it('removes the snackbar through the returned close function', () => {
    let close: (() => void) | undefined;
    renderManager([
      {
        args: { label: 'Closable', severity: 'error' },
        onCreated: (fn) => {
          close = fn;
        },
      },
    ]);

    fireEvent.click(screen.getByRole('button', { name: 'Show Closable' }));
    expect(screen.getByText('Closable')).toBeTruthy();

    expect(close).toBeDefined();
    act(() => {
      close?.();
    });

    expect(screen.queryByText('Closable')).toBeNull();
  });

  describe('onClose', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('is called once when the snackbar hides on its own', () => {
      vi.useFakeTimers();
      const onClose = vi.fn();
      renderManager([{ args: { label: 'Saved', severity: 'success', onClose } }]);

      fireEvent.click(screen.getByRole('button', { name: 'Show Saved' }));
      act(() => {
        vi.advanceTimersByTime(5000);
      });

      expect(screen.queryByText('Saved')).toBeNull();
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('is called when another snackbar replaces this one', () => {
      const onClose = vi.fn();
      renderManager([{ args: { label: 'First', onClose } }, { args: { label: 'Second' } }]);

      fireEvent.click(screen.getByRole('button', { name: 'Show First' }));
      expect(onClose).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button', { name: 'Show Second' }));

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('is called once when the action is clicked', () => {
      const onClose = vi.fn();
      renderManager([
        { args: { label: 'Saved', action: { label: 'Undo', onClick: vi.fn() }, onClose } },
      ]);

      fireEvent.click(screen.getByRole('button', { name: 'Show Saved' }));
      fireEvent.click(screen.getByRole('button', { name: 'Undo' }));

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});

describe('Snackbar', () => {
  it('calls onClose when the action is clicked without onActionClick', () => {
    const onClose = vi.fn();
    render(<Snackbar label="Standalone" actionLabel="Got it" onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
