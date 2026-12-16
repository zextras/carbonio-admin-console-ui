/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useTranslation } from 'react-i18next';

/**
 * Italian texts of the "send as" and "send to" tabs of a distribution list, keyed by their
 * translation key. They are provided by the app itself instead of the translation files (the tab
 * keys clash with the keys nested under them, so they cannot be translated there); every other
 * locale keeps going through the regular translations with the English fallback.
 *
 * The placeholders (`{{name}}`, `<bold>`) are the ones `Trans` expects in its `defaults`.
 */
const ITALIAN_SEND_TAB_TEXTS: Record<string, string> = {
	'domain.distributionList.sendAs': 'Delegati',
	'domain.distributionList.sendTo': 'Permessi invio',

	'domain.distributionList.sendAs.sendAs': 'Invia come',
	'domain.distributionList.sendAs.editPermissionLevel': 'Modifica livello di permesso',
	'domain.distributionList.sendAs.saveChanges': 'SALVA MODIFICHE',
	'domain.distributionList.sendAs.permissionLevel': 'Livello di permesso',
	'domain.distributionList.sendAs.permissionLevelSendMsg':
		'Consente a un utente di inviare e-mail che sembrano provenire direttamente da una lista di distribuzione, senza alcuna indicazione di chi le abbia effettivamente inviate',
	'domain.distributionList.sendAs.permissionLevelSendOnBehalfOfMsg':
		'Consente a un utente di inviare un\'e-mail in cui il destinatario vede, ad esempio, "nome.cognome@mail.com per conto di una lista di distribuzione"',
	'domain.distributionList.sendAs.removeAuthorizedSender': 'Rimuovi mittente autorizzato',
	'domain.distributionList.sendAs.removeAuthorizedSenderMsg':
		'Sei sicuro di voler rimuovere <bold>{{name}}</bold> con livello di permesso <bold>{{permission}}</bold> dalla lista?',
	'domain.distributionList.sendAs.authorizedSenders': 'Mittenti autorizzati',
	'domain.distributionList.sendAs.senderAddedSuccessfully':
		'Il mittente autorizzato è stato aggiunto con successo',
	'domain.distributionList.sendAs.senderRemovedSuccessfully':
		'Il mittente autorizzato è stato rimosso con successo',
	'domain.distributionList.sendAs.permissionUpdatedSuccessfully':
		'Il livello di permesso è stato aggiornato con successo',
	'domain.distributionList.sendAs.managePermissionDescriptionMsg':
		'Consenti ad altri di inviare e-mail come questa lista di distribuzione',
	'domain.distributionList.sendAs.addSendersByEmail': 'Aggiungi mittenti tramite indirizzo e-mail',
	'domain.distributionList.sendAs.addAccount': 'AGGIUNGI ACCOUNT',
	'domain.distributionList.sendAs.authorizedSendersList':
		'Mittenti autorizzati di questa lista di distribuzione',
	'domain.distributionList.sendAs.searchSenders': 'Cerca mittenti',

	'domain.distributionList.sendTo.acceptMessageFrom': 'Accetta messaggi da',
	'domain.distributionList.sendTo.managePermissionDescriptionMsg':
		'Controlla chi può inviare e-mail a questa lista di distribuzione',
	'domain.distributionList.sendTo.addSendersByEmail': 'Aggiungi mittenti tramite indirizzo e-mail',
	'domain.distributionList.sendTo.authorizedSendersToList':
		'Mittenti autorizzati a inviare a questa lista di distribuzione',
	'domain.distributionList.sendTo.searchSenders': 'Cerca mittenti',
};

/**
 * Italian text of a send tab key when the admin's language is Italian, `undefined` for any other
 * language or for a key that is not hardcoded, so the caller falls back to its regular `t(...)`.
 */
export function getItalianSendTabText(language: string | undefined, key: string): string | undefined {
	if (!language?.toLowerCase().startsWith('it')) {
		return undefined;
	}
	return ITALIAN_SEND_TAB_TEXTS[key];
}

/**
 * `useTranslation` for the send tabs: the hardcoded Italian text wins when the language is
 * Italian, anything else is resolved by the regular `t(key, defaultValue)`.
 */
export function useSendTabTranslation() {
	const [t, i18n] = useTranslation();
	const language = i18n.language;

	function translate(key: string, defaultValue: string): string {
		return getItalianSendTabText(language, key) ?? t(key, defaultValue);
	}

	return { t: translate, language } as const;
}
