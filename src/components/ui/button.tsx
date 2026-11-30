import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib/utils';

// Adapted from the shadcn Base UI Nova Button registry for CaptionsInTab's theme.
const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground enabled:hover:bg-[var(--primary-hover)]',
        outline: 'border-border bg-card hover:bg-muted',
        ghost: 'border-transparent text-muted-foreground hover:bg-muted',
        destructive: 'border-transparent bg-destructive text-white',
        destructiveOutline: 'border-destructive/40 text-destructive hover:bg-destructive/10',
        icon: 'size-[38px] rounded-lg hover:bg-muted',
        plain: '',
      },
      size: {
        default: '',
        sm: '',
      },
    },
    compoundVariants: [
      {
        variant: ['default', 'outline', 'ghost', 'destructive', 'destructiveOutline'],
        className: 'min-h-10 gap-2 rounded-lg border px-4 text-sm font-semibold whitespace-nowrap',
      },
      {
        variant: ['default', 'outline', 'ghost', 'destructive', 'destructiveOutline'],
        size: 'sm',
        className: 'min-h-[34px] px-3',
      },
    ],
    defaultVariants: { variant: 'default', size: 'default' },
  }
);

export function Button({
  className,
  variant,
  size,
  type = 'button',
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
