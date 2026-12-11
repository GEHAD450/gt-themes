/** The small green «متجر حيّ» mark on a live demo store's picture. */
export function LiveBadge({ isAr }: { isAr: boolean }) {
  return (
    <span className="absolute top-3 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur ltr:left-3 rtl:right-3">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75 motion-reduce:hidden" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
      </span>
      {isAr ? 'متجر حيّ' : 'Live store'}
    </span>
  );
}

/** A demo store's address as people read it: "0nyzqw.zid.store". */
export const hostOf = (url: string): string => url.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
