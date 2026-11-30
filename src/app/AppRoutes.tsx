import type { ComponentProps } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { EditorPage } from '@/pages/editor/EditorPage';
import { HomePage } from '@/pages/home/HomePage';
import type { Settings } from '@/shared/settings/settings-types';
import { AppRoute } from './routes';
import type { useTranscriptionWorkspace } from './use-transcription-workspace';

export function AppRoutes({
  workspace,
  settings,
  onSettings,
  onRecord,
  recorder,
}: {
  workspace: ReturnType<typeof useTranscriptionWorkspace>;
  settings: Settings;
  onSettings: (settings: Settings) => void;
  onRecord: () => void;
  recorder?: ComponentProps<typeof HomePage>['recorder'];
}) {
  const { draft, media } = workspace;
  return (
    <Routes>
      <Route
        path={AppRoute.Home}
        element={
          <HomePage
            modelId={settings.modelId}
            language={settings.language}
            onModelChange={(modelId) => onSettings({ ...settings, modelId })}
            onLanguageChange={(language) => onSettings({ ...settings, language })}
            media={media.media}
            fileError={media.error}
            onFile={media.selectFile}
            onRecord={onRecord}
            recorder={recorder}
            onSample={media.loadSample}
            loadingSample={media.loadingSample}
            onTranscribe={workspace.startTranscription}
          />
        }
      />
      <Route
        path={AppRoute.Editor}
        element={
          draft ? (
            <EditorPage
              key={draft.project.id}
              project={draft.project}
              mediaUrl={draft.mediaUrl}
              mediaType={draft.mediaType}
              onBack={workspace.goHome}
              onChange={workspace.update}
              onDownload={workspace.markDownloaded}
            />
          ) : (
            <Navigate to={AppRoute.Home} replace />
          )
        }
      />
      <Route path="*" element={<Navigate to={AppRoute.Home} replace />} />
    </Routes>
  );
}
