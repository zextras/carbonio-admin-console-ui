/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import {
  ComboboxInput,
  type ComboboxItem,
  Container,
  ListItems,
  ListPanelItem,
} from '@zextras/ui-components';
import {
  replaceHistory,
  useIsAdvanced,
  useMailstoreServers,
  useRelativePathname,
} from '@zextras/ui-shared';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { matchPath } from 'react-router';

import {
  DATA_VOLUMES,
  HSM_SETTINGS,
  IS_SERVER_LIST_EXPANDED,
  IS_SERVER_SPECIFIC_LIST_EXPANDED,
  S3CONNECTOR_LIST,
  SERVERS_LIST,
} from '../../constants';
import { SECTION_ROUTES } from '../storage-section-routes';

export const StorageSidebar = () => {
  const [t] = useTranslation();

  const relativePathname = useRelativePathname();
  const serverMatch = matchPath(`/:server/:operation`, relativePathname);
  const opMatch = serverMatch ? null : matchPath(`/:operation`, relativePathname);
  const selectedOperationItem = serverMatch?.params.operation ?? opMatch?.params.operation ?? null;
  const selectedServer = serverMatch?.params.server ?? '';
  const isServerSelect = !!serverMatch;

  const { data: volumeList = [], isError, isLoading } = useMailstoreServers();
  const isAdvanced = useIsAdvanced();

  const [isServerListExpand, setIsServerListExpand] = useState(
    () => localStorage.getItem(IS_SERVER_LIST_EXPANDED) !== 'false',
  );
  const [isServerSpecificListExpand, setIsServerSpecificListExpand] = useState(
    () => localStorage.getItem(IS_SERVER_SPECIFIC_LIST_EXPANDED) !== 'false',
  );
  const [searchVolumeName, setSearchVolumeName] = useState(selectedServer);

  const [prevSelectedServer, setPrevSelectedServer] = useState(selectedServer);
  if (selectedServer !== prevSelectedServer) {
    setPrevSelectedServer(selectedServer);
    setSearchVolumeName(isServerSelect ? selectedServer : '');
  }

  const filteredServers = volumeList.filter((item) => item.name?.includes(searchVolumeName));

  const serverComboboxItems: Array<ComboboxItem> = filteredServers.map((volume) => ({
    id: volume.id ?? '',
    label: volume.name ?? '',
  }));

  const handleSelectServer = (item: ComboboxItem): void => {
    setSearchVolumeName(item.label);
    replaceHistory(`/${item.label}/${DATA_VOLUMES}`);
  };

  const isShowError =
    !isError &&
    !isLoading &&
    volumeList.length > 0 &&
    filteredServers.length === 0 &&
    searchVolumeName !== '';

  const globalServerOption = SECTION_ROUTES.filter((route) => !route.prefix).map((route) => ({
    id: route.id,
    name: t(route.labelKey, route.labelDefault),
    isSelected: true,
  }));

  const globalOptions = isAdvanced
    ? globalServerOption
    : globalServerOption.filter((item) => item.id !== S3CONNECTOR_LIST);

  const serverSpecificOption = SECTION_ROUTES.filter(
    (route) => route.prefix === ':server',
  ).map((route) => ({
    id: route.id,
    name: t(route.labelKey, route.labelDefault),
    isSelected: isServerSelect,
  }));

  const serverOptions = isAdvanced
    ? serverSpecificOption
    : serverSpecificOption.filter((item) => item.id !== HSM_SETTINGS);

  const toggleServer = (): void => {
    setIsServerListExpand((prev) => {
      const next = !prev;
      if (next) {
        localStorage.removeItem(IS_SERVER_LIST_EXPANDED);
      } else {
        localStorage.setItem(IS_SERVER_LIST_EXPANDED, 'false');
      }
      return next;
    });
  };

  const toggleServerSpecific = (): void => {
    setIsServerSpecificListExpand((prev) => {
      const next = !prev;
      if (next) {
        localStorage.removeItem(IS_SERVER_SPECIFIC_LIST_EXPANDED);
      } else {
        localStorage.setItem(IS_SERVER_SPECIFIC_LIST_EXPANDED, 'false');
      }
      return next;
    });
  };

  const handleInputChange = (ev: React.ChangeEvent<HTMLInputElement>): void => {
    setSearchVolumeName(ev.target.value);
  };

  const handleCustomIconClick = (): void => {
    if (searchVolumeName !== '') {
      setSearchVolumeName('');
      replaceHistory(`/${SERVERS_LIST}`);
    }
  };

  const handleSelectOperation = (id: string): void => {
    if (id === DATA_VOLUMES || id === HSM_SETTINGS) {
      replaceHistory(`/${selectedServer}/${id}`);
    } else {
      replaceHistory(`/${id}`);
    }
  };

  return (
    <Container
      orientation="column"
      crossAlignment="flex-start"
      mainAlignment="flex-start"
      style={{ overflowY: 'auto' }}
      width="100%"
      background="gray5"
    >
      <Container crossAlignment="flex-start" mainAlignment="flex-start">
        <ListPanelItem
          title={t('label.global_servers', 'Global Servers')}
          isListExpanded={isServerListExpand}
          setToggleView={toggleServer}
        />
        {isServerListExpand && (
          <ListItems
            label={t('label.global_servers', 'Global Servers')}
            items={globalOptions}
            selectedOperationItem={selectedOperationItem}
            setSelectedOperationItem={handleSelectOperation}
          />
        )}
        <div className="box-border w-full px-lg pt-lg">
          <ComboboxInput
            label={t('label.select_a_server', 'Select a Server')}
            items={serverComboboxItems}
            loading={isLoading}
            value={searchVolumeName}
            onChange={handleInputChange}
            onSelect={handleSelectServer}
            onClear={handleCustomIconClick}
            hasError={isShowError}
            description={
              isShowError
                ? t(
                    'label.not_found_check_the_text_and_try_again',
                    'Not found - check the text and try again',
                  )
                : undefined
            }
          />
        </div>
        <ListPanelItem
          title={t('label.server_details', 'Server Details')}
          isListExpanded={isServerSpecificListExpand}
          setToggleView={toggleServerSpecific}
        />
        {isServerSpecificListExpand && (
          <ListItems
            label={t('label.server_details', 'Server Details')}
            items={serverOptions}
            selectedOperationItem={selectedOperationItem}
            setSelectedOperationItem={handleSelectOperation}
          />
        )}
      </Container>
    </Container>
  );
};
