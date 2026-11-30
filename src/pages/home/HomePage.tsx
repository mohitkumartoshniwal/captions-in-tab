import { ShieldCheck } from 'lucide-react';
import type { ComponentProps } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ModelSelect } from '@/shared/components/ModelSelect';
import { TranscriptionLanguageSelect } from '@/shared/components/TranscriptionLanguageSelect';
import type { ErrorKey } from '@/shared/errors';
import { useMessages } from '@/shared/i18n/use-messages';
import { ICON_SIZE } from '@/shared/lib/icon-size';
import { MediaSourcePicker } from './components/MediaSourcePicker';
import { Recorder } from './components/recorder/Recorder';

export function HomePage({
  modelId,
  language,
  onModelChange,
  onLanguageChange,
  fileError,
  onTranscribe,
  recorder,
  ...picker
}: {
  modelId: string;
  language: string;
  onModelChange: (modelId: string) => void;
  onLanguageChange: (language: string) => void;
  fileError?: ErrorKey;
  onTranscribe: () => void;
  recorder?: ComponentProps<typeof Recorder>;
} & ComponentProps<typeof MediaSourcePicker>) {
  const { t } = useMessages();
  return (
    <main className="mx-auto w-[min(1120px,calc(100%-40px))] pt-[72px] pb-20 max-[800px]:pt-12 max-[560px]:w-[calc(100%-24px)] max-[560px]:pt-9 max-[560px]:pb-14">
      <section className="mx-auto mb-8 max-w-[700px] text-center">
        <div className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-primary">
          <ShieldCheck size={ICON_SIZE.action} /> {t('privacyEyebrow')}
        </div>
        <h1 className="mb-4 text-[clamp(2.15rem,6vw,3.4rem)] leading-[1.05] font-bold tracking-[-0.055em]">
          {t('headline')}
        </h1>
        <p className="mx-auto max-w-[620px] text-lg leading-relaxed text-muted-foreground max-[560px]:text-base">
          {t('introduction')}
        </p>
      </section>
      <section
        className="mx-auto max-w-[820px] rounded-2xl border border-border bg-card p-[22px] shadow-xs max-[560px]:p-3"
        aria-label={t('startTranscription')}
      >
        <MediaSourcePicker {...picker} />
        {fileError && (
          <Alert className="mt-3" variant="destructive">
            {t(fileError)}
          </Alert>
        )}
        <div className="mt-5 grid grid-cols-2 gap-4 max-[560px]:grid-cols-1">
          <ModelSelect
            id="home-model"
            label={t('model')}
            value={modelId}
            showRecommendation
            onChange={onModelChange}
          />
          <TranscriptionLanguageSelect
            id="home-language"
            label={t('speechLanguage')}
            value={language}
            modelId={modelId}
            onChange={onLanguageChange}
          />
        </div>
        <Button
          variant="default"
          className="mt-2.5 h-[46px] w-full"
          disabled={!picker.media || Boolean(picker.loadingSample)}
          onClick={onTranscribe}
        >
          {t('transcribe')}
        </Button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs">
          <ShieldCheck size={ICON_SIZE.compact} />
          {t('mediaPrivacy')}
        </p>
      </section>
      {recorder && <Recorder {...recorder} />}
    </main>
  );
}
