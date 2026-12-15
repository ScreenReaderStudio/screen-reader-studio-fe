'use client';

import { Tabs as TabsPrimitive } from 'radix-ui';
import { forwardRef } from 'react';

import { cn } from '@/shared/lib/cn';

type TabsContentProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>;

const TabsContent = forwardRef<React.ElementRef<typeof TabsPrimitive.Content>, TabsContentProps>(
  ({ className, ...props }, ref) => (
    <TabsPrimitive.Content ref={ref} className={cn(className)} {...props} />
  )
);

TabsContent.displayName = TabsPrimitive.Content.displayName;

export default TabsContent;
