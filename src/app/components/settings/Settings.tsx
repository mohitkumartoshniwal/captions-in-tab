import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Modal } from '@/shared/components/Modal';
import { ModelSelect } from '@/shared/components/ModelSelect';
import { TranscriptionLanguageSelect } from '@/shared/components/TranscriptionLanguageSelect';
import { isLocale, localeCatalogs } from '@/shared/i18n/locale-catalogs';
import { useMessages } from '@/shared/i18n/use-messages';
import type { Settings as SettingsType } from '@/shared/settings/settings-types';
import { ThemePreference } from '@/shared/theme/theme';
import { StorageSettings } from './storage/StorageSettings';

export function SettingsPanel({
  open,
  onOpenChange,
  settings,
  onSettings,
  busy,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  settings: SettingsType;
  onSettings: (s: SettingsType) => void;
  busy: boolean;
}) {
  const { t } = useMessages();
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={t('settings')}
      description={t('settingsDescription')}
      wide
    >
      <div className="flex flex-col gap-6">
        <section>
          <h3 className="mb-3 text-sm font-bold">{t('generalSettings')}</h3>
          <div className="grid grid-cols-2 gap-4 max-[560px]:grid-cols-1">
            <label className="text-sm font-medium text-muted-foreground" htmlFor="settings-theme">
              {t('theme')}
              <NativeSelect
                id="settings-theme"
                value={settings.theme}
                onChange={(e) =>
                  onSettings({ ...settings, theme: e.target.value as ThemePreference })
                }
              >
                <NativeSelectOption value={ThemePreference.System}>
                  {t('systemTheme')}
                </NativeSelectOption>
                <NativeSelectOption value={ThemePreference.Light}>
                  {t('lightTheme')}
                </NativeSelectOption>
                <NativeSelectOption value={ThemePreference.Dark}>
                  {t('darkTheme')}
                </NativeSelectOption>
              </NativeSelect>
            </label>
            <label
              className="text-sm font-medium text-muted-foreground"
              htmlFor="settings-interface-language"
            >
              {t('interfaceLanguage')}
              <NativeSelect
                id="settings-interface-language"
                value={settings.locale}
                onChange={(event) => {
                  const locale = event.target.value;
                  if (isLocale(locale)) onSettings({ ...settings, locale });
                }}
              >
                {Object.entries(localeCatalogs).map(([locale, { label }]) => (
                  <NativeSelectOption key={locale} value={locale} lang={locale}>
                    {label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            <ModelSelect
              id="settings-default-model"
              label={t('defaultModel')}
              value={settings.modelId}
              onChange={(modelId) => onSettings({ ...settings, modelId })}
            />
            <TranscriptionLanguageSelect
              id="settings-default-language"
              label={t('defaultSpeechLanguage')}
              value={settings.language}
              modelId={settings.modelId}
              onChange={(language) => onSettings({ ...settings, language })}
            />
          </div>
        </section>
        <StorageSettings open={open} busy={busy} />
      </div>
    </Modal>
  );
}
