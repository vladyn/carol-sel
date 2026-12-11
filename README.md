# Infinite Scroll Carousel

A horizontal card carousel driven by vertical input (mouse wheel, trackpad, or touch). Cards live in a real horizontal scroll container; reaching either end of a lap silently jumps by one copy width so the motion loops infinitely in both directions. Per-card scale and opacity come from CSS scroll-driven animations on the viewport.

## Live Demo

[https://carol-j65nzywq5-vladyns-projects.vercel.app/](https://carol-j65nzywq5-vladyns-projects.vercel.app/)

## Features

- Scroll-only interaction — no buttons, dots, or autoplay; the carousel advances from vertical wheel/touch (and arrow keys)
- Seamless infinite loop in both directions via duplicated item copies and imperceptible `scrollLeft` resets
- Per-card scale/opacity via CSS `view-timeline` / `animation-timeline` on the horizontal scrollport
- Built with React + TypeScript

## Getting Started

### Prerequisites
- Node.js 18+
- npm (or pnpm/yarn — swap the commands below accordingly)

### Install
```bash
npm install
```

### Run in development
```bash
npm run dev
```
Starts a local dev server with hot reload.

### Build for production
```bash
npm run build
```
Outputs a production-ready bundle to `dist/`.

### Preview the production build
```bash
npm run preview
```

### Run tests
```bash
npm run test
```
Runs the Vitest suite (`jsdom` environment) covering carousel scroll/wrap behavior and card rendering.

## Project Structure
