/*
 * SPDX-FileCopyrightText: 2024 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { AnyFormApi } from '@tanstack/react-form';
import { useId } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { themeConfigStore } from '../../../types';
import styles from './theme-configs.module.css';
import { ThemeFieldInput } from './theme-field-input';
import { HTTPS_URL_ERROR_LABEL } from './white-label-schema';

type EndUserThemeConfigsProps = {
  form: AnyFormApi;
  globalTheme?: themeConfigStore;
  isGlobalTheme?: boolean;
  hasModifyRights?: boolean;
};

export const EndUserThemeConfigs = ({
  form,
  globalTheme,
  isGlobalTheme,
  hasModifyRights,
}: EndUserThemeConfigsProps) => {
  const [t] = useTranslation();
  const fieldId = useId();

  return (
    <>
      <div className={styles.groupHeader}>
        <ds-text as="h3" size="small" color="gray0" weight="bold">
          {t('label.end_user_webapp', 'End User Webapp')}
        </ds-text>
      </div>
      <div className={styles.fieldLabel}>
        <ds-text as="p" size="small" color="gray0">
          {t(
            'label.end_user_theme_description',
            'In this section you can customize the WebApp with your company logo and image.',
          )}
        </ds-text>
      </div>
      <div className={styles.groupHeader}>
        <ds-text as="h4" size="small" color="gray0" weight="bold">
          {t('label.title_and_copyrights_information', 'Title & Copyrights Information')}
        </ds-text>
      </div>
      <div className={styles.fieldLabel}>
        <ds-text as="p" size="small" color="gray0">
          {t('label.title_theme_note', 'The title is the name that will appear on the browser tab')}
        </ds-text>
      </div>
      <div className={styles.fieldWrapper}>
        <ThemeFieldInput
          form={form}
          name="carbonioWebUiTitle"
          label={t('label.title', 'Title')}
          globalTheme={globalTheme}
          isGlobalTheme={isGlobalTheme}
          hasModifyRights={hasModifyRights}
        />
      </div>
      <div className={styles.fieldLabel}>
        <ds-text as="p" size="small" color="gray0">
          {t(
            'label.copyrights_theme_note',
            'The copyrights information will appear on the login box footer',
          )}
        </ds-text>
      </div>
      <div className={styles.fieldWrapper}>
        <ThemeFieldInput
          form={form}
          name="carbonioWebUiDescription"
          label={t('label.copyrights_information', 'Copyrights information')}
          globalTheme={globalTheme}
          isGlobalTheme={isGlobalTheme}
          hasModifyRights={hasModifyRights}
        />
      </div>
      <div className={styles.dividerContainer}>
        <ds-divider></ds-divider>
      </div>
      <div className={styles.groupHeader}>
        <ds-text as="h4" size="small" color="gray0" weight="bold">
          {t('label.logo', 'Logo')}
        </ds-text>
      </div>
      <div className={styles.fieldLabel}>
        <ds-text as="p" size="small" color="gray0">
          {t(
            'label.logo_description',
            'Paste the URL of the logo for the login page. Use SVG or PNG file with transparent background, dimension 240x120 pixels.',
          )}
        </ds-text>
      </div>
      <div className={styles.listRow}>
        <div className={styles.fieldLabel}>
          <ds-text as="label" id={`${fieldId}-light-login-logo`} size="small" color="gray0">
            <Trans
              i18nKey="label.light_mode"
              defaults="<bold>Light</bold> Mode"
              components={{ bold: <strong /> }}
            />{' '}
            {t('label.logo_for_login_page', 'Logo for Login Page')}
          </ds-text>
        </div>
        <div className={styles.fieldLabel}>
          <ds-text as="label" id={`${fieldId}-dark-login-logo`} size="small" color="gray0">
            <Trans
              i18nKey="label.dark_mode"
              defaults="<bold>Dark</bold> Mode"
              components={{ bold: <strong /> }}
            />{' '}
            {t('label.logo_for_login_page', 'Logo for Login Page')}
          </ds-text>
        </div>
      </div>
      <div className={styles.listRow}>
        <div
          className={styles.fieldWrapper}
          role="group"
          aria-labelledby={`${fieldId}-light-login-logo`}
        >
          <ThemeFieldInput
            form={form}
            name="carbonioWebUiLoginLogo"
            labelledBy={`${fieldId}-light-login-logo`}
            label="Ex. https://upload.yourlogo.com/"
            globalTheme={globalTheme}
            isGlobalTheme={isGlobalTheme}
            hasModifyRights={hasModifyRights}
            warnWhenProxyBlocked
            errorLabel={HTTPS_URL_ERROR_LABEL}
            errorLabelDefault="You need to use the HTTPS protocol"
          />
        </div>
        <div
          className={styles.fieldWrapper}
          role="group"
          aria-labelledby={`${fieldId}-dark-login-logo`}
        >
          <ThemeFieldInput
            form={form}
            name="carbonioWebUiDarkLoginLogo"
            labelledBy={`${fieldId}-dark-login-logo`}
            label="Ex. https://upload.yourlogo.com/"
            globalTheme={globalTheme}
            isGlobalTheme={isGlobalTheme}
            hasModifyRights={hasModifyRights}
            warnWhenProxyBlocked
            errorLabel={HTTPS_URL_ERROR_LABEL}
            errorLabelDefault="You need to use the HTTPS protocol"
          />
        </div>
      </div>
      <div className={styles.listRow}>
        <div className={styles.fieldLabel}>
          <ds-text as="label" id={`${fieldId}-light-app-logo`} size="small" color="gray0">
            <Trans
              i18nKey="label.light_mode"
              defaults="<bold>Light</bold> Mode"
              components={{ bold: <strong /> }}
            />{' '}
            {t('label.logo_for_webapp', 'Logo for WebApp')}
          </ds-text>
        </div>
        <div className={styles.fieldLabel}>
          <ds-text as="label" id={`${fieldId}-dark-app-logo`} size="small" color="gray0">
            <Trans
              i18nKey="label.dark_mode"
              defaults="<bold>Dark</bold> Mode"
              components={{ bold: <strong /> }}
            />{' '}
            {t('label.logo_for_webapp', 'Logo for WebApp')}
          </ds-text>
        </div>
      </div>
      <div className={styles.listRow}>
        <div
          className={styles.fieldWrapper}
          role="group"
          aria-labelledby={`${fieldId}-light-app-logo`}
        >
          <ThemeFieldInput
            form={form}
            name="carbonioWebUiAppLogo"
            labelledBy={`${fieldId}-light-app-logo`}
            label="Ex. https://upload.yourlogo.com/"
            globalTheme={globalTheme}
            isGlobalTheme={isGlobalTheme}
            hasModifyRights={hasModifyRights}
            warnWhenProxyBlocked
            errorLabel={HTTPS_URL_ERROR_LABEL}
            errorLabelDefault="You need to use the HTTPS protocol"
          />
        </div>
        <div
          className={styles.fieldWrapper}
          role="group"
          aria-labelledby={`${fieldId}-dark-app-logo`}
        >
          <ThemeFieldInput
            form={form}
            name="carbonioWebUiDarkAppLogo"
            labelledBy={`${fieldId}-dark-app-logo`}
            label="Ex. https://upload.yourlogo.com/"
            globalTheme={globalTheme}
            isGlobalTheme={isGlobalTheme}
            hasModifyRights={hasModifyRights}
            warnWhenProxyBlocked
            errorLabel={HTTPS_URL_ERROR_LABEL}
            errorLabelDefault="You need to use the HTTPS protocol"
          />
        </div>
      </div>
      <div className={styles.dividerContainer}>
        <ds-divider></ds-divider>
      </div>
      <div className={styles.groupHeader}>
        <ds-text as="h4" id={`${fieldId}-favicon`} size="small" color="gray0" weight="bold">
          {t('label.favicon', 'Favicon')}
        </ds-text>
      </div>
      <div className={styles.fieldLabel}>
        <ds-text as="p" size="small" color="gray0">
          {t(
            'label.favicon_description',
            'Paste the URL of the favicon for the login page. Use an ICO file, dimension 32x32 pixels.',
          )}
        </ds-text>
      </div>
      <div className={styles.fieldWrapper} role="group" aria-labelledby={`${fieldId}-favicon`}>
        <ThemeFieldInput
          form={form}
          name="carbonioWebUiFavicon"
          labelledBy={`${fieldId}-favicon`}
          label="Ex. https://upload.yourlogo.com/"
          globalTheme={globalTheme}
          isGlobalTheme={isGlobalTheme}
          hasModifyRights={hasModifyRights}
          warnWhenProxyBlocked
          errorLabel={HTTPS_URL_ERROR_LABEL}
          errorLabelDefault="You need to use the HTTPS protocol"
        />
      </div>
      <div className={styles.dividerContainer}>
        <ds-divider></ds-divider>
      </div>
      <div className={styles.groupHeader}>
        <ds-text as="h4" size="small" color="gray0" weight="bold">
          {t('label.background_for_the_login_page', 'Background for the Login Page')}
        </ds-text>
      </div>
      <div className={styles.fieldLabel}>
        <ds-text as="p" size="small" color="gray0">
          {t(
            'label.background_description',
            'Paste the URL of the image for the login page. Use a JPG or a PNG file, with a minimum resolution of 1280x720 pixels, a ratio of 16:9 and smaller than 800KB.',
          )}
        </ds-text>
      </div>
      <div className={styles.listRow}>
        <div className={styles.fieldLabel}>
          <ds-text as="label" id={`${fieldId}-light-background`} size="small" color="gray0">
            <Trans
              i18nKey="label.light_mode"
              defaults="<bold>Light</bold> Mode"
              components={{ bold: <strong /> }}
            />{' '}
            {t('label.background_login_page', 'Background Login Page')}
          </ds-text>
        </div>
        <div className={styles.fieldLabel}>
          <ds-text as="label" id={`${fieldId}-dark-background`} size="small" color="gray0">
            <Trans
              i18nKey="label.dark_mode"
              defaults="<bold>Dark</bold> Mode"
              components={{ bold: <strong /> }}
            />{' '}
            {t('label.background_login_page', 'Background Login Page')}
          </ds-text>
        </div>
      </div>
      <div className={styles.listRow}>
        <div
          className={styles.fieldWrapper}
          role="group"
          aria-labelledby={`${fieldId}-light-background`}
        >
          <ThemeFieldInput
            form={form}
            name="carbonioWebUiLoginBackground"
            labelledBy={`${fieldId}-light-background`}
            label="Ex. https://upload.yourlogo.com/"
            globalTheme={globalTheme}
            isGlobalTheme={isGlobalTheme}
            hasModifyRights={hasModifyRights}
            warnWhenProxyBlocked
            errorLabel={HTTPS_URL_ERROR_LABEL}
            errorLabelDefault="You need to use the HTTPS protocol"
          />
        </div>
        <div
          className={styles.fieldWrapper}
          role="group"
          aria-labelledby={`${fieldId}-dark-background`}
        >
          <ThemeFieldInput
            form={form}
            name="carbonioWebUiDarkLoginBackground"
            labelledBy={`${fieldId}-dark-background`}
            label="Ex. https://upload.yourlogo.com/"
            globalTheme={globalTheme}
            isGlobalTheme={isGlobalTheme}
            hasModifyRights={hasModifyRights}
            warnWhenProxyBlocked
            errorLabel={HTTPS_URL_ERROR_LABEL}
            errorLabelDefault="You need to use the HTTPS protocol"
          />
        </div>
      </div>
      <div className={styles.dividerContainer}>
        <ds-divider></ds-divider>
      </div>
      <div className={styles.noteSpaced}>
        <ds-text as="p" size="small" color="gray0">
          <Trans
            i18nKey="label.please_note"
            defaults="<bold>Please note</bold>"
            components={{ bold: <strong /> }}
          />{' '}
          {t(
            'label.virtualhost_avaibility_helpertext',
            'that in order to make the virtualHost available, nginx configuration must be reloaded on all the proxyes first.',
          )}
        </ds-text>
      </div>
      <div className={styles.listRow}>
        <div className={styles.subBlock}>
          <div className={styles.subHeader}>
            <ds-text as="h4" size="small" color="gray0" weight="bold">
              {t('label.login', 'Login')}
            </ds-text>
          </div>
          <ThemeFieldInput
            form={form}
            name="carbonioWebUILoginURL"
            label={t('label.enduser_login_redirect_url', 'LogIn redirect destination (URL)')}
            globalTheme={globalTheme}
            isGlobalTheme={isGlobalTheme}
            hasModifyRights={hasModifyRights}
            errorLabel={HTTPS_URL_ERROR_LABEL}
            errorLabelDefault="You need to use the HTTPS protocol"
          />
        </div>
        <div className={styles.subBlock}>
          <div className={styles.subHeader}>
            <ds-text as="h4" size="small" color="gray0" weight="bold">
              {t('label.logout', 'Logout')}
            </ds-text>
          </div>
          <ThemeFieldInput
            form={form}
            name="carbonioWebUILogoutURL"
            label={t('label.enduser_logout_redirect_url', 'On Logout, redirect the User to (URL)')}
            globalTheme={globalTheme}
            isGlobalTheme={isGlobalTheme}
            hasModifyRights={hasModifyRights}
            errorLabel={HTTPS_URL_ERROR_LABEL}
            errorLabelDefault="You need to use the HTTPS protocol"
          />
        </div>
      </div>
    </>
  );
};
