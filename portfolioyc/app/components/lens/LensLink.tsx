'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentProps } from 'react';
import { useLens } from './LensContext';

/**
 * An internal link that tells the engine where the click happened, so the
 * transition lens opens there. Navigation itself is plain next/link.
 */
export default function LensLink({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const engine = useLens();
  const pathname = usePathname();
  return (
    <Link
      href={href}
      data-go=""
      onClick={(e) => {
        onClick?.(e);
        // A new tab or window: the route does not change here.
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        engine.aim(e, href === pathname);
      }}
      {...rest}
    />
  );
}
