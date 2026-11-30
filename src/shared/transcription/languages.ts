import { getModel, ModelLanguage } from './models';

export const DEFAULT_SPEECH_LANGUAGE = 'en';

// Candidate tokens shared by the multilingual Whisper models in the registry.
const candidateCodes =
  'en zh de es ru ko fr ja pt tr pl ca nl ar sv it id hi fi vi he uk el ms cs ro da hu ta no th ur hr bg lt la mi ml cy sk te fa lv bn sr az sl kn et mk br eu is hy ne mn bs kk sq sw gl mr pa si km sn yo so af oc ka be tg sd gu am yi lo uz fo ht ps tk nn mt sa lb my bo tl mg as tt haw ln ha ba jw su'.split(
    ' '
  );
const indiaCodes = 'as bn gu hi kn ml mr ne pa sa sd ta te ur'.split(' ');

function availableCodes(modelId: string): readonly string[] {
  const model = getModel(modelId);
  if (model.languages === ModelLanguage.EnglishOnly) return [DEFAULT_SPEECH_LANGUAGE];
  const releasedCodes = [DEFAULT_SPEECH_LANGUAGE, ...(model.verifiedSpeechLanguages ?? [])];
  if (import.meta.env.DEV && import.meta.env.VITE_VERIFY_SPEECH_LANGUAGES === '1') {
    return [...new Set([...candidateCodes, ...releasedCodes])];
  }
  return releasedCodes;
}

export function resolveSpeechLanguage(modelId: string, code: unknown) {
  return typeof code === 'string' && availableCodes(modelId).includes(code)
    ? code
    : DEFAULT_SPEECH_LANGUAGE;
}

export function getSpeechLanguageGroups(locale: string, modelId: string) {
  const available = availableCodes(modelId).filter((code) => code !== DEFAULT_SPEECH_LANGUAGE);
  const names = new Intl.DisplayNames(locale, { type: 'language' });
  const collator = new Intl.Collator(locale);
  function sorted(codes: string[]) {
    return codes
      .map((code) => ({
        code,
        name: names.of(code === 'jw' ? 'jv' : code) ?? code,
      }))
      .sort((a, b) => collator.compare(a.name, b.name));
  }
  return {
    indiaLanguages: sorted(available.filter((code) => indiaCodes.includes(code))),
    otherLanguages: sorted(available.filter((code) => !indiaCodes.includes(code))),
  };
}
