import { ArrowLeft, ChevronDown, Download } from 'lucide-react';
import { useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { downloadProject } from '@/pages/editor/export';
import { ERRORS, type ErrorKey, errorMessage } from '@/shared/errors';
import { useMessages } from '@/shared/i18n/use-messages';
import { ICON_SIZE } from '@/shared/lib/icon-size';
import { CaptionFormat, type Project } from '@/shared/transcription/project-types';

const FORMAT_LABELS = {
  [CaptionFormat.Text]: 'formatTxt',
  [CaptionFormat.SubRip]: 'formatSrt',
  [CaptionFormat.WebVtt]: 'formatVtt',
} as const;
const TIMED_FORMATS = [CaptionFormat.Text, CaptionFormat.SubRip, CaptionFormat.WebVtt];

export function EditorHeader({
  project,
  onBack,
  onRename,
  onDownload,
}: {
  project: Project;
  onBack: () => void;
  onRename: (name: string) => void;
  onDownload: () => void;
}) {
  const [downloadError, setDownloadError] = useState<ErrorKey>();
  const formats = project.hasTimestamps ? TIMED_FORMATS : [CaptionFormat.Text];

  function download(format: CaptionFormat) {
    setDownloadError(undefined);
    try {
      downloadProject(project, format);
      onDownload();
    } catch (error) {
      setDownloadError(errorMessage(error, ERRORS.downloadFailed));
    }
  }

  const { t } = useMessages();
  return (
    <>
      <header className="mb-5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 max-[560px]:gap-x-1">
        <Button
          variant="icon"
          className="h-10"
          onClick={onBack}
          aria-label={t('newTranscription')}
          title={t('newTranscription')}
        >
          <ArrowLeft />
        </Button>
        <div className="min-w-0">
          <Input
            className="h-10 w-full border-transparent bg-transparent px-1.5 text-base font-bold dark:bg-transparent max-[560px]:text-sm"
            aria-label={t('projectName')}
            value={project.name}
            onChange={(event) => onRename(event.target.value)}
          />
          <span className="block px-1.5 text-xs text-[var(--success)]">{t('sessionOnly')}</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" />}>
            <Download size={ICON_SIZE.action} aria-hidden="true" />
            {t('download')}
            <ChevronDown size={ICON_SIZE.compact} aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {formats.map((format) => (
              <DropdownMenuItem key={format} onClick={() => download(format)}>
                {t(FORMAT_LABELS[format])}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      {downloadError && (
        <Alert className="mb-3" variant="destructive">
          {t(downloadError)}
        </Alert>
      )}
    </>
  );
}
