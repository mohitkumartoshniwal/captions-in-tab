import { useMemo } from 'react';
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { useMessages } from '@/shared/i18n/use-messages';
import {
  DEFAULT_SPEECH_LANGUAGE,
  getSpeechLanguageGroups,
  resolveSpeechLanguage,
} from '@/shared/transcription/languages';

export function TranscriptionLanguageSelect({
  id,
  label,
  value,
  modelId,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  modelId: string;
  onChange: (value: string) => void;
}) {
  const { t, locale } = useMessages();
  const { indiaLanguages, otherLanguages } = useMemo(
    () => getSpeechLanguageGroups(locale, modelId),
    [locale, modelId]
  );
  const groups = [
    { label: t('languagesOfIndia'), choices: indiaLanguages },
    { label: t('otherLanguages'), choices: otherLanguages },
  ].filter(({ choices }) => choices.length > 0);
  return (
    <label className="text-sm font-medium text-muted-foreground" htmlFor={id}>
      {label}
      <NativeSelect
        id={id}
        value={resolveSpeechLanguage(modelId, value)}
        disabled={groups.length === 0}
        onChange={(event) => onChange(event.target.value)}
      >
        <NativeSelectOption value={DEFAULT_SPEECH_LANGUAGE}>
          {t('englishSpeech')}
        </NativeSelectOption>
        {groups.map(({ label, choices }) => (
          <NativeSelectOptGroup key={label} label={label}>
            {choices.map(({ code, name }) => (
              <NativeSelectOption key={code} value={code}>
                {name}
              </NativeSelectOption>
            ))}
          </NativeSelectOptGroup>
        ))}
      </NativeSelect>
    </label>
  );
}
