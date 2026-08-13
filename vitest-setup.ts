import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/svelte';
import { afterEach } from 'vitest';

afterEach(() => cleanup());

Object.defineProperty(HTMLElement.prototype, 'scrollTo', {
  configurable: true,
  value(options: ScrollToOptions) {
    if (typeof options === 'object' && typeof options.top === 'number') this.scrollTop = options.top;
  }
});
