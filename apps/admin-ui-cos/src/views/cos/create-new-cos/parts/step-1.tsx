/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { ListRow } from '@zextras/ui-components';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { CosNameField } from '../fields/cos-name-field';
import { DescriptionField } from '../fields/description-field';
import { EditionField } from '../fields/edition-field';
import { NotesField } from '../fields/notes-field';
import type { CreateCosFormApi } from '../types';
import { StepFooter } from './step-footer';
import { StepHeader } from './step-header';
import styles from './steps.module.css';

type CreateNewCosStep1Props = {
  form: CreateCosFormApi;
};

export const CreateNewCosStep1 = ({ form }: CreateNewCosStep1Props) => {
  const [t] = useTranslation();
  const editionTitleId = useId();
  const editionDescriptionId = useId();

  const sectionTitle = t('label.general_information', 'General Information');
  const editionSectionTitle = t('label.edition.title', 'Edition');

  const editionSectionDescription = t(
    'label.edition.description',
    'Select the edition associated with this class of service',
  );

  return (
    <div className={styles.root}>
      <StepHeader />
      <div className={styles.scrollArea}>
        <div className={styles.formRow}>
          <div className={styles.formPanel}>
            <div className={styles.sectionTitle}>
              <ds-text as="strong" size="small" weight="bold" color="gray0">
                {sectionTitle}
              </ds-text>
            </div>
            <ListRow>
              <CosNameField form={form} />
            </ListRow>
            <ListRow>
              <DescriptionField form={form} />
            </ListRow>
            <ListRow>
              <NotesField form={form} />
            </ListRow>
            <div className={styles.sectionTitle}>
              <ds-text as="strong" size="small" weight="bold" color="gray0" id={editionTitleId}>
                {editionSectionTitle}
              </ds-text>
              <ds-text as="span" size="small" color="gray0" id={editionDescriptionId}>
                {editionSectionDescription}
              </ds-text>
            </div>
            <ListRow>
              <div className={styles.radioGroup}>
                <EditionField
                  form={form}
                  labelledBy={editionTitleId}
                  describedBy={editionDescriptionId}
                />
              </div>
            </ListRow>
          </div>
        </div>
      </div>
      <StepFooter isFirstStep onPrimary={() => form.handleSubmit()} />
    </div>
  );
};
