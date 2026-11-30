import { Menu } from '@base-ui/react/menu';
import { cn } from '@/shared/lib/utils';

export const DropdownMenu = Menu.Root;
export const DropdownMenuTrigger = Menu.Trigger;

const MENU_TRIGGER_GAP_PX = 6;
const VIEWPORT_EDGE_PADDING_PX = 8;

export function DropdownMenuContent({ className, ...props }: Menu.Popup.Props) {
  return (
    <Menu.Portal>
      <Menu.Positioner
        align="end"
        sideOffset={MENU_TRIGGER_GAP_PX}
        collisionPadding={VIEWPORT_EDGE_PADDING_PX}
        className="z-50"
      >
        <Menu.Popup
          data-slot="dropdown-menu-content"
          className={cn(
            'min-w-36 max-w-[var(--available-width)] rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md outline-none',
            className
          )}
          {...props}
        />
      </Menu.Positioner>
    </Menu.Portal>
  );
}

export function DropdownMenuItem({ className, ...props }: Menu.Item.Props) {
  return (
    <Menu.Item
      data-slot="dropdown-menu-item"
      className={cn(
        'flex min-h-9 cursor-default items-center rounded-md px-2.5 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground',
        className
      )}
      {...props}
    />
  );
}
