import { useState } from 'react';
import { BrowserRouter, useLocation } from 'react-router';
import { useSettings } from '@/shared/hooks/use-settings';
import { LocaleContext, useMessages } from '@/shared/i18n/use-messages';
import { AppRoutes } from './AppRoutes';
import { AppHeader } from './components/AppHeader';
import { AppUpdateNotice } from './components/app-update/AppUpdateNotice';
import { JobStatus } from './components/JobStatus';
import { SettingsPanel } from './components/settings/Settings';
import { useTranscriptionWorkspace } from './use-transcription-workspace';

export default function App() {
  const preferences = useSettings();
  return (
    <LocaleContext.Provider value={preferences.settings.locale}>
      <BrowserRouter>
        <Workspace preferences={preferences} />
      </BrowserRouter>
    </LocaleContext.Provider>
  );
}

function Workspace({ preferences }: { preferences: ReturnType<typeof useSettings> }) {
  const workspace = useTranscriptionWorkspace(preferences.settings);
  const { settings, setSettings, toggleTheme, darkTheme } = preferences;
  const { job } = workspace;
  const location = useLocation();
  const [recorderLocation, setRecorderLocation] = useState<typeof location>();
  const recorderOpen = recorderLocation === location;
  const [settingsOpen, setSettingsOpen] = useState(false);

  const { t } = useMessages();
  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader
        darkTheme={darkTheme}
        onHome={workspace.goHome}
        onSettings={() => setSettingsOpen(true)}
        onThemeChange={toggleTheme}
      />
      <AppUpdateNotice allowed={!job.busy && !recorderOpen && !workspace.hasUndownloadedDraft} />
      <AppRoutes
        workspace={workspace}
        settings={settings}
        onSettings={setSettings}
        onRecord={() => {
          workspace.prepareRecording();
          setRecorderLocation(location);
        }}
        recorder={
          recorderOpen
            ? {
                onClose: () => setRecorderLocation(undefined),
                onUse: (blob, duration) => {
                  workspace.attachRecording(blob, duration);
                  setRecorderLocation(undefined);
                },
              }
            : undefined
        }
      />
      <JobStatus {...job} onDismiss={job.dismiss} />
      <SettingsPanel
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        settings={settings}
        onSettings={setSettings}
        busy={job.busy}
      />
      <footer className="mt-auto flex justify-between border-t border-border px-[max(20px,calc((100%-1120px)/2))] py-5 text-xs text-muted-foreground max-[560px]:flex-col max-[560px]:gap-1">
        <span>{t('footerBrand')}</span>
        <span>{t('footerPrivacy')}</span>
      </footer>
    </div>
  );
}
