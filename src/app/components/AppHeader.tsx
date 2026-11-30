import { Moon, Settings as SettingsIcon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMessages } from '@/shared/i18n/use-messages';
import { ICON_SIZE } from '@/shared/lib/icon-size';
export function AppHeader({
  darkTheme,
  onHome,
  onSettings,
  onThemeChange,
}: {
  darkTheme: boolean;
  onHome: () => void;
  onSettings: () => void;
  onThemeChange: () => void;
}) {
  const { t } = useMessages();
  return (
    <header className="sticky top-0 z-20 h-16 border-b border-border bg-card/90 backdrop-blur-md max-[560px]:h-[58px]">
      <div className="mx-auto flex h-full w-[min(1120px,calc(100%-40px))] items-center justify-between max-[560px]:w-[calc(100%-24px)]">
        <Button
          variant="plain"
          className="rounded-lg p-0"
          aria-label={t('homeLink')}
          onClick={onHome}
        >
          <span className="flex items-center gap-2.5 font-bold tracking-tight max-[560px]:text-sm">
            <img className="rounded-lg" src="/logo-icon.svg" alt="" width="32" height="32" />
            <span>{t('appName')}</span>
          </span>
        </Button>
        <nav className="flex items-center gap-1" aria-label={t('navLabel')}>
          <Button
            variant="plain"
            className="gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground max-[560px]:size-[38px] max-[560px]:p-0"
            aria-label={t('settings')}
            onClick={onSettings}
          >
            <SettingsIcon size={ICON_SIZE.navigation} />
            <span className="max-[560px]:hidden">{t('settings')}</span>
          </Button>
          <Button
            variant="icon"
            aria-label={t(darkTheme ? 'switchLight' : 'switchDark')}
            onClick={onThemeChange}
          >
            {darkTheme ? <Sun size={ICON_SIZE.dialog} /> : <Moon size={ICON_SIZE.dialog} />}
          </Button>
        </nav>
      </div>
    </header>
  );
}
