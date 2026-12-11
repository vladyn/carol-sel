import React, { useEffect, useMemo, useRef } from 'react';
import { Card } from './Card';
import type { CardProps } from './Card';

interface CarouselProps {
  items: CardProps[];
}

// Duplicate the item set so a visually identical copy always sits on
// either side of the "active" lap — this is what makes the scroll
// reset below imperceptible.
const COPIES = 3;

export const Carousel: React.FC<CarouselProps> = ({ items }) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const carouselItems = useMemo(() => {
    if (items.length === 0) return items;
    return Array.from({ length: COPIES }, () => items).flat();
  }, [items]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || items.length === 0) return;

    const entries = track.querySelectorAll('.carousel-item');
    if (entries.length === 0) return;

    let copyWidth = 0;
    let wrapping = false;

    const measure = () => {
      const itemWidth = entries[0].getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(track).gap) || 0;
      copyWidth = items.length * (itemWidth + gap);
    };

    const settleToMiddleCopy = () => {
      measure();
      if (copyWidth <= 0) return;
      wrapping = true;
      viewport.scrollLeft = copyWidth;
      wrapping = false;
    };

    const wrapIfNeeded = () => {
      if (wrapping || copyWidth <= 0) return;
      const { scrollLeft } = viewport;
      if (scrollLeft < copyWidth * 0.5) {
        wrapping = true;
        viewport.scrollLeft = scrollLeft + copyWidth;
        wrapping = false;
      } else if (scrollLeft > copyWidth * 1.5) {
        wrapping = true;
        viewport.scrollLeft = scrollLeft - copyWidth;
        wrapping = false;
      }
    };

    const advance = (delta: number) => {
      viewport.scrollLeft += delta;
      wrapIfNeeded();
    };

    const handleWheel = (event: WheelEvent) => {
      if (event.deltaY === 0) return;
      event.preventDefault();
      const delta =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? event.deltaY * 16
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? event.deltaY * window.innerHeight
            : event.deltaY;
      advance(delta);
    };

    let touchY: number | null = null;
    const handleTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? null;
    };
    const handleTouchMove = (event: TouchEvent) => {
      const nextTouchY = event.touches[0]?.clientY;
      if (touchY === null || nextTouchY === undefined) return;
      event.preventDefault();
      advance(touchY - nextTouchY);
      touchY = nextTouchY;
    };
    const handleTouchEnd = () => {
      touchY = null;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const step = Math.max(copyWidth / (items.length * 2), 1);
      switch (event.key) {
        case 'ArrowDown':
        case 'ArrowRight':
          event.preventDefault();
          advance(step);
          break;
        case 'ArrowUp':
        case 'ArrowLeft':
          event.preventDefault();
          advance(-step);
          break;
        default:
          break;
      }
    };

    const handleScroll = () => {
      wrapIfNeeded();
    };

    const handleResize = () => {
      const progress =
        copyWidth > 0 ? (viewport.scrollLeft - copyWidth) / copyWidth : 0;
      measure();
      if (copyWidth <= 0) return;
      wrapping = true;
      viewport.scrollLeft = copyWidth + progress * copyWidth;
      wrapping = false;
      wrapIfNeeded();
    };

    settleToMiddleCopy();

    viewport.addEventListener('wheel', handleWheel, { passive: false });
    viewport.addEventListener('touchstart', handleTouchStart, { passive: true });
    viewport.addEventListener('touchmove', handleTouchMove, { passive: false });
    viewport.addEventListener('touchend', handleTouchEnd);
    viewport.addEventListener('scroll', handleScroll, { passive: true });
    viewport.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    return () => {
      viewport.removeEventListener('wheel', handleWheel);
      viewport.removeEventListener('touchstart', handleTouchStart);
      viewport.removeEventListener('touchmove', handleTouchMove);
      viewport.removeEventListener('touchend', handleTouchEnd);
      viewport.removeEventListener('scroll', handleScroll);
      viewport.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [items]);

  return (
    <div className="scroll-container">
      <div
        className="carousel-scroller-viewport"
        ref={viewportRef}
        tabIndex={0}
        role="region"
        aria-label="Image carousel"
      >
        <div className="carousel-track" ref={trackRef}>
          {carouselItems.map((item, index) => (
            <div className="carousel-item" key={`carousel-item-${index}`}>
              <Card {...item} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
