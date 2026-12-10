import React from 'react';
import '@testing-library/jest-dom';

// Mock Plotly (full & factory modular builds) which need browser canvas/SVG APIs not fully present in jsdom
vi.mock('react-plotly.js', () => ({
  default: () => React.createElement('div', { 'data-testid': 'plotly-mock' }, 'Plotly Chart Mock'),
}));

vi.mock('react-plotly.js/factory', () => ({
  default: () => () =>
    React.createElement('div', { 'data-testid': 'plotly-mock' }, 'Plotly Chart Mock'),
}));

vi.mock('plotly.js/lib/core', () => ({
  default: { register: vi.fn() },
}));
vi.mock('plotly.js/lib/scatter', () => ({ default: {} }));
vi.mock('plotly.js/lib/scattergl', () => ({ default: {} }));
vi.mock('plotly.js/lib/bar', () => ({ default: {} }));
vi.mock('plotly.js/lib/histogram', () => ({ default: {} }));

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock IntersectionObserver for jsdom test runner
class MockIntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
});

Object.defineProperty(global, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
});
