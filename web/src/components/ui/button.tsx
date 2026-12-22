'use client';

import { Button as ButtonPrimitive } from '@base-ui/react/button';
import type { ComponentProps } from 'react';
import { cn } from '../../lib/utils';

type ButtonProps = Omit<ComponentProps<typeof ButtonPrimitive>, 'className'> & {
  className?: string;
};

export function Button({ className, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      className={cn(
        'inline-flex min-h-11 items-center justify-center rounded-md bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800 disabled:opacity-60',
        className,
      )}
      {...props}
    />
  );
}
