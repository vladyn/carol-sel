// Carousel.test.tsx
import { render, screen, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Carousel } from './Carousel';
import type { CardProps } from './Card';

vi.mock('./Card', () => ({
  Card: ({ title }: { title: string }) => <div data-testid="card">{title}</div>,
}));

const items: CardProps[] = [
  { image: '/a.jpg', title: 'Alpha', caption: 'One', description: 'First card' },
  { image: '/b.jpg', title: 'Beta', caption: 'Two', description: 'Second card' },
  { image: '/c.jpg', title: 'Gamma', caption: 'Three', description: 'Third card' },
];

const ITEM_WIDTH = 300;
const GAP = 0;

function makeRect(partial: Partial<DOMRect>): DOMRect {
  return {
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: 0,
    height: 0,
    x: 0,
    y: 0,
    toJSON: () => ({}),
    ...partial,
  };
}

let getRectMock: ReturnType<typeof vi.spyOn>;

const mockRects = () => {
  getRectMock.mockImplementation(function (this: HTMLElement) {
    if (this.classList.contains('carousel-item')) {
      return makeRect({ left: 0, width: ITEM_WIDTH });
    }
    return makeRect({});
  });
};

const copyWidth = () => items.length * (ITEM_WIDTH + GAP);

const getViewport = () =>
  document.querySelector('.carousel-scroller-viewport') as HTMLElement;

beforeEach(() => {
  vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(800);
  vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1200);

  getRectMock = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect');
  mockRects();

  // jsdom does not implement layout-backed scrollLeft; keep a writable value.
  Object.defineProperty(HTMLElement.prototype, 'scrollLeft', {
    configurable: true,
    get(this: HTMLElement) {
      return Number(this.dataset.scrollLeft ?? 0);
    },
    set(this: HTMLElement, value: number) {
      this.dataset.scrollLeft = String(value);
      this.dispatchEvent(new Event('scroll'));
    },
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollLeft');
});

describe('Carousel', () => {
  it('renders three duplicated copies of the item set', () => {
    render(<Carousel items={items} />);
    expect(screen.getAllByTestId('card')).toHaveLength(items.length * 3);
  });

  it('renders no items when given an empty list, without crashing', () => {
    const { container } = render(<Carousel items={[]} />);
    expect(container.querySelectorAll('.carousel-item')).toHaveLength(0);
  });

  it('starts on the middle copy', () => {
    render(<Carousel items={items} />);
    expect(getViewport().scrollLeft).toBeCloseTo(copyWidth(), 2);
  });

  it('advances scrollLeft in proportion to wheel delta', () => {
    render(<Carousel items={items} />);
    const viewport = getViewport();
    const start = viewport.scrollLeft;

    viewport.dispatchEvent(
      new WheelEvent('wheel', { deltaY: 150, cancelable: true }),
    );

    expect(viewport.scrollLeft).toBeCloseTo(start + 150, 2);
  });

  it('wraps forward without changing document scroll position', () => {
    render(<Carousel items={items} />);
    const viewport = getViewport();
    const pageScrollBefore = window.scrollY;

    // Push past the trailing edge of the middle copy so wrap subtracts one lap.
    viewport.scrollLeft = copyWidth() * 1.5 + 10;

    expect(viewport.scrollLeft).toBeCloseTo(copyWidth() * 0.5 + 10, 2);
    expect(window.scrollY).toBe(pageScrollBefore);
  });

  it('wraps backward from the leading edge', () => {
    render(<Carousel items={items} />);
    const viewport = getViewport();

    viewport.scrollLeft = copyWidth() * 0.5 - 10;

    expect(viewport.scrollLeft).toBeCloseTo(copyWidth() * 1.5 - 10, 2);
  });

  it('prevents default on wheel input', () => {
    render(<Carousel items={items} />);
    const event = new WheelEvent('wheel', { deltaY: -100, cancelable: true });
    getViewport().dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('removes input and resize listeners on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const { unmount } = render(<Carousel items={items} />);
    const viewport = getViewport();
    const viewportRemoveSpy = vi.spyOn(viewport, 'removeEventListener');
    unmount();

    expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    expect(viewportRemoveSpy).toHaveBeenCalledWith('wheel', expect.any(Function));
    expect(viewportRemoveSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(viewportRemoveSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
  });
});
