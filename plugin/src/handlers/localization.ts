import * as framer from 'framer-plugin';
import type { ToolParams } from '../../../shared/types';

export async function getActiveLocale() {
  const locale = await framer.getActiveLocale();
  return { locale };
}

export async function getDefaultLocale() {
  const locale = await framer.getDefaultLocale();
  return { locale };
}

export async function getLocales() {
  const locales = await framer.getLocales();
  return { locales };
}

export async function getLocalizationGroups() {
  const groups = await framer.getLocalizationGroups();
  return { groups };
}

export async function setLocalizationData(params: ToolParams['localization.setLocalizationData']) {
  await framer.setLocalizationData(params.locale, params.data);
  return { ok: true };
}

export const handlers = {
  'localization.getActiveLocale': getActiveLocale,
  'localization.getDefaultLocale': getDefaultLocale,
  'localization.getLocales': getLocales,
  'localization.getLocalizationGroups': getLocalizationGroups,
  'localization.setLocalizationData': setLocalizationData,
};

export default handlers;