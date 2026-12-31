import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { opens } from '@/lib/sections';

/** The site's link: one that leads to a hidden part is not drawn. `keep`: its words stay, without the address (inside a sentence or a path). */
export default function Link({ keep, ...props }: ComponentProps<typeof NextLink> & { keep?: boolean }) {
  if (typeof props.href !== 'string' || opens(props.href)) return <NextLink {...props} />;
  return keep ? <span>{props.children}</span> : null;
}
