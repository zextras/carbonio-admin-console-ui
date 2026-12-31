/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { type ReactNode, useContext, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type Location,
  UNSAFE_DataRouterContext,
  useBlocker,
  useLocation,
  useNavigate,
} from 'react-router';

import { Modal } from '../feedback/Modal';

type SaveOutcome = boolean | void;

type RouteLeavingGuardProps = Readonly<{
  when?: boolean;
  onSave: () => SaveOutcome | Promise<SaveOutcome>;
  children?: ReactNode;
}>;

async function isSaveRefused(onSave: RouteLeavingGuardProps['onSave']): Promise<boolean> {
  try {
    return (await onSave()) === false;
  } catch (error) {
    console.error(error);
    return false;
  }
}

function DefaultUnsavedChangesBody() {
  const [t] = useTranslation();
  return (
    <>
      <ds-text as="p">
        {t(
          'label.unsaved_changes_line1',
          'Are you sure you want to leave this page without saving?',
        )}
      </ds-text>
      <ds-text as="p">
        {t('label.unsaved_changes_line2', 'All your unsaved changes will be lost')}
      </ds-text>
    </>
  );
}

export const RouteLeavingGuard = (props: RouteLeavingGuardProps) => {
  const dataRouterContext = useContext(UNSAFE_DataRouterContext);
  if (dataRouterContext) {
    return <RouteLeavingGuardDataRouter {...props} />;
  }
  return <RouteLeavingGuardBrowserRouter {...props} />;
};

function RouteLeavingGuardDataRouter({ children, when, onSave }: RouteLeavingGuardProps) {
  const [t] = useTranslation();
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when === true && currentLocation.pathname !== nextLocation.pathname,
  );
  const [savingLocation, setSavingLocation] = useState<Location | null>(null);
  const blockerRef = useRef<typeof blocker | null>(null);

  useLayoutEffect(() => {
    blockerRef.current = blocker;
    return () => {
      blockerRef.current = null;
    };
  }, [blocker]);

  const onLeave = (): void => {
    if (blocker.state === 'blocked') {
      blocker.proceed();
    }
  };

  const onSaveAndLeave = async (): Promise<void> => {
    setSavingLocation(blocker.location ?? null);
    const isRefused = await isSaveRefused(onSave);
    const currentBlocker = blockerRef.current;
    if (currentBlocker?.state !== 'blocked') {
      return;
    }
    if (isRefused) {
      currentBlocker.reset();
    } else {
      currentBlocker.proceed();
    }
  };

  return (
    <Modal
      open={blocker.state === 'blocked' && blocker.location !== savingLocation}
      onClose={onLeave}
      onConfirm={() => void onSaveAndLeave()}
      title={t('label.unsaved_changes', 'You have unsaved changes')}
      dismissLabel={t('label.leave_anyway', 'Leave anyway')}
      confirmLabel={t('label.save_and_leave', 'Save and leave')}
    >
      {children ?? <DefaultUnsavedChangesBody />}
    </Modal>
  );
}

function RouteLeavingGuardBrowserRouter({ children, when, onSave }: RouteLeavingGuardProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const lastLocationInitial = useRef(location).current;
  const [modalVisible, setModalVisible] = useState(false);
  const [lastLocation, setLastLocation] = useState<Location>(lastLocationInitial);
  const [confirmedNavigation, setConfirmedNavigation] = useState(false);
  const [t] = useTranslation();

  const onClose = (): void => {
    setModalVisible(false);
    setConfirmedNavigation(true);
  };

  const onConfirm = async (): Promise<void> => {
    setModalVisible(false);
    if (await isSaveRefused(onSave)) {
      setLastLocation(lastLocationInitial);
    } else {
      setConfirmedNavigation(true);
    }
  };

  useLayoutEffect(() => {
    function handleBlockedNavigation(nextLocation: Location): boolean {
      if (
        !confirmedNavigation &&
        nextLocation.pathname !== (lastLocation?.pathname || lastLocationInitial.pathname)
      ) {
        setModalVisible(true);
        setLastLocation(nextLocation);
        return false;
      }
      return true;
    }
    if (
      when &&
      !confirmedNavigation &&
      location.pathname !== lastLocationInitial.pathname &&
      location.pathname !== lastLocation?.pathname
    ) {
      const shouldBlock = handleBlockedNavigation(location);
      if (!shouldBlock) {
        void navigate(lastLocation?.pathname || lastLocationInitial.pathname, { replace: true });
      }
    }
  }, [location, when, confirmedNavigation, lastLocation, lastLocationInitial, navigate]);

  useLayoutEffect(() => {
    if (confirmedNavigation && lastLocation) {
      void navigate(lastLocation.pathname);
    }
  }, [confirmedNavigation, lastLocation, navigate]);

  return (
    <Modal
      open={modalVisible}
      onClose={onClose}
      onConfirm={() => void onConfirm()}
      title={t('label.unsaved_changes', 'You have unsaved changes')}
      dismissLabel={t('label.leave_anyway', 'Leave anyway')}
      confirmLabel={t('label.save_and_leave', 'Save and leave')}
    >
      {children ?? <DefaultUnsavedChangesBody />}
    </Modal>
  );
}
