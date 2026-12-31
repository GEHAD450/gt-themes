'use client';

import { useEffect, useRef, useState } from 'react';
import { useCalm } from './Film';
import { useLocale } from './Shell';

/** Pixels in a second: slow enough to read a card on its way. */
const SPEED = 42;

/**
 * A row that never stops: its cards go by without an end, and wait under a mouse, a finger or the keyboard. It is pulled by
 * hand either way. `children`: one full set of cards; the row repeats it as often as the screen needs, for the eye only.
 * A reader who asked for less motion gets a plain row to scroll.
 */
export function Belt({ children, className }: { children: React.ReactNode; className: string }) {
  const { locale } = useLocale();
  const calm = useCalm();
  const box = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(0);

  useEffect(() => {
    const room = box.current, belt = track.current, set = belt?.firstElementChild as HTMLElement | null;
    if (!room || !belt || !set || calm) { setCopies(0); return; }
    const way = locale === 'ar' ? 1 : -1;
    let width = 0, x = 0, last = 0, frame = 0, seen = false, over = false, wait = 0;
    let grab: { id: number; from: number; x: number; moved: boolean } | null = null;
    const draw = () => { belt.style.transform = `translate3d(${(way * x).toFixed(2)}px,0,0)`; };
    const go = (to: number) => { if (width) x = ((to % width) + width) % width; draw(); };
    const measure = () => {
      width = set.getBoundingClientRect().width;
      if (width) setCopies(Math.ceil(room.clientWidth / width));
      go(x);
    };
    const tick = (now: number) => {
      const past = Math.min(now - last, 60);
      last = now;
      if (!over && !grab && now > wait) go(x + (SPEED * past) / 1000);
      frame = seen ? requestAnimationFrame(tick) : 0;
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(room);
    sizes.observe(set);
    const eye = new IntersectionObserver((entries) => {
      seen = entries[entries.length - 1].isIntersecting; // a busy page tells several changes at once: the last one counts
      if (seen && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    });
    eye.observe(room);

    const enter = (event: PointerEvent) => { if (event.pointerType === 'mouse') over = true; };
    const leave = () => { over = false; };
    const down = (event: PointerEvent) => { if (event.button === 0) grab = { id: event.pointerId, from: event.clientX, x, moved: false }; };
    const move = (event: PointerEvent) => {
      if (!grab || event.pointerId !== grab.id) return;
      const by = event.clientX - grab.from;
      if (!grab.moved && Math.abs(by) < 7) return;
      if (!grab.moved) { grab.moved = true; room.setPointerCapture(grab.id); }
      go(grab.x + way * by);
    };
    let pulled = false;
    const up = () => {
      if (!grab) return;
      pulled = grab.moved;
      grab = null;
      wait = performance.now() + 1200;
      window.setTimeout(() => { pulled = false; }, 0);
    };
    // letting go of a pull is not a press on the card under it
    const click = (event: MouseEvent) => { if (pulled) { event.preventDefault(); event.stopPropagation(); } };
    // the keyboard: stand still, with the card it is on in the middle
    const focus = (event: FocusEvent) => {
      const part = event.target as HTMLElement;
      if (!part.matches(':focus-visible')) return;
      over = true;
      room.scrollLeft = 0;
      const card = part.closest('li')?.getBoundingClientRect(), all = room.getBoundingClientRect();
      if (card) go(x + way * (all.left + all.width / 2 - card.left - card.width / 2));
    };
    room.addEventListener('pointerenter', enter);
    room.addEventListener('pointerleave', leave);
    room.addEventListener('pointerdown', down);
    room.addEventListener('pointermove', move);
    room.addEventListener('pointerup', up);
    room.addEventListener('pointercancel', up);
    room.addEventListener('click', click, true);
    room.addEventListener('focusin', focus);
    room.addEventListener('focusout', leave);
    return () => {
      cancelAnimationFrame(frame);
      seen = false;
      sizes.disconnect();
      eye.disconnect();
      belt.style.transform = '';
      room.removeEventListener('pointerenter', enter);
      room.removeEventListener('pointerleave', leave);
      room.removeEventListener('pointerdown', down);
      room.removeEventListener('pointermove', move);
      room.removeEventListener('pointerup', up);
      room.removeEventListener('pointercancel', up);
      room.removeEventListener('click', click, true);
      room.removeEventListener('focusin', focus);
      room.removeEventListener('focusout', leave);
    };
  }, [calm, locale]);

  return (
    <div ref={box} className={`belt${calm ? ' still' : ''}`} onDragStart={(event) => event.preventDefault()}>
      <div ref={track} className="belt-in">
        <ul className={className}>{children}</ul>
        {Array.from({ length: copies }, (_, index) => (
          <ul key={index} className={className} aria-hidden="true" inert>{children}</ul>
        ))}
      </div>
    </div>
  );
}
