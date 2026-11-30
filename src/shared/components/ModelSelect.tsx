import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { useMessages } from '@/shared/i18n/use-messages';
import { MODELS } from '@/shared/transcription/models';

export function ModelSelect({
  id,
  label,
  value,
  onChange,
  showRecommendation = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (modelId: string) => void;
  showRecommendation?: boolean;
}) {
  const { t } = useMessages();
  return (
    <label className="text-sm font-medium text-muted-foreground" htmlFor={id}>
      {label}
      <NativeSelect id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {MODELS.map((model) => (
          <NativeSelectOption key={model.id} value={model.id}>
            {t(model.name)}
            {showRecommendation && model.recommended ? t('recommended') : ''}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </label>
  );
}
