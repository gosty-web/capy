import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

global.ResizeObserver = global.ResizeObserver ?? ResizeObserverMock;
HTMLCanvasElement.prototype.getContext = () => null;

afterEach(() => {
  cleanup();
});
