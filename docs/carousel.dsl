# Carousel Domain Language
#
# This is the executable-domain model for the Infinite Scroll Carousel.
# It records the observable contract established by the React components,
# Vitest tests, and implementation comments. It is intentionally framework
# neutral: a renderer may implement it with React, CSS, Canvas, or another UI.

carousel InfiniteScroll {
  viewport full-screen
  presentation horizontal
  interaction scroll-only

  cards Card[] {
    require image: Url
    require title: Text
    require caption: Text
    require description: Text
    optional className: CssClass

    render {
      root class "carousel-card" + className
      image source image alt title loading lazy
      text caption as "card-caption"
      heading title level 3 as "card-title"
      text description as "card-description"
    }
  }

  track {
    copies 3
    active-copy middle
    item-width measured
    gap measured
    copy-width = cards.count * (item-width + gap)
    start-offset = copy-width
  }

  state {
    scroll-left: Pixel = start-offset
    touch-origin-y: Pixel? = none
    wrapping: Boolean = false
  }

  input {
    wheel delta-y {
      ignore when delta-y == 0
      prevent-default
      advance delta-y
    }

    touch-start y { touch-origin-y = y }
    touch-move y when touch-origin-y exists {
      prevent-default
      advance touch-origin-y - y
      touch-origin-y = y
    }
    touch-end { touch-origin-y = none }

    key ArrowDown | ArrowRight {
      prevent-default
      advance max(copy-width / (cards.count * 2), 1)
    }
    key ArrowUp | ArrowLeft {
      prevent-default
      advance -max(copy-width / (cards.count * 2), 1)
    }
  }

  motion {
    advance delta = scroll-left = scroll-left + delta; wrap-if-needed
    wrap-if-needed when not wrapping {
      if scroll-left < copy-width * 0.5 {
        wrapping = true
        scroll-left = scroll-left + copy-width
        wrapping = false
      }
      if scroll-left > copy-width * 1.5 {
        wrapping = true
        scroll-left = scroll-left - copy-width
        wrapping = false
      }
    }
  }

  focus-animation each card {
    source CSS view-timeline inline on scrollport
    animation carousel-scale auto linear both
    keyframes {
      0.0 { scale 0.90; opacity 0.55 }
      0.5 { scale 1.06; opacity 1.00; translate-y -15px }
      1.0 { scale 0.90; opacity 0.55 }
    }
  }

  lifecycle {
    mount when cards.count > 0 {
      measure copy-width
      scroll-left = start-offset
      listen wheel non-passive on viewport
      listen touch-start passive on viewport
      listen touch-move non-passive on viewport
      listen touch-end on viewport
      listen scroll passive on viewport => wrap-if-needed
      listen keydown on viewport
      listen window.resize => remeasure and restore relative progress
    }

    mount when cards.count == 0 { render no carousel items }

    unmount {
      remove all input and resize listeners
    }
  }

  invariants {
    rendered-card-count = cards.count * 3 when cards.count > 0
    rendered-card-count = 0 when cards.count == 0
    forward and reverse input both wrap without document scrolling
    every image alternative-text = card.title
    every image loading = lazy
    custom card classes preserve "carousel-card"
  }
}

# Example instance used by the application.
use InfiniteScroll with cards [
  card "Neon Metropolis" {
    image "/assets/neon_city.jpg"
    caption "Futuristic"
    description "A sprawling cyberpunk cityscape washed in brilliant neon light."
    class "neon-card-first"
  },
  card "Bioluminescent Grove" {
    image "/assets/cyberpunk_forest.jpg"
    caption "Nature"
    description "A hidden forest lit by purple and teal flora."
  }
]
