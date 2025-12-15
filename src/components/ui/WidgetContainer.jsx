import React from 'react';
import { cn } from '@/lib/utils';

export function WidgetContainer({ children, className, position = 'top-left' }) {
  const positionClasses = {
    'top-left': 'top-5 left-5',
    'top-right': 'top-5 right-5',
    'bottom-left': 'bottom-8 left-5',
    'bottom-right': 'bottom-8 right-5',
  };

  return (
    <div
      className={cn(
        'absolute bg-white rounded-lg shadow-lg p-3 z-10',
        positionClasses[position],
        'max-w-[220px] md:max-w-[280px]',
        className
      )}
    >
      {children}
    </div>
  );
}