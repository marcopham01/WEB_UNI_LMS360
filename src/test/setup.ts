// Vitest setup file – provide a browser-like environment and useful matchers
import "@testing-library/jest-dom";

// 1) webcrypto (some libs expect global crypto.subtle)
import { webcrypto as nodeWebcrypto } from "node:crypto";

if (!globalThis.crypto) globalThis.crypto = nodeWebcrypto as unknown as Crypto;

// 2) TextEncoder/TextDecoder for JSDOM
import { TextEncoder, TextDecoder } from "node:util";

if (!globalThis.TextEncoder) globalThis.TextEncoder = TextEncoder as any;

if (!globalThis.TextDecoder)
  globalThis.TextDecoder =
    TextDecoder as unknown as typeof globalThis.TextDecoder;

// 3) ResizeObserver mock (used by UI components)
class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (!globalThis.ResizeObserver)
  globalThis.ResizeObserver = MockResizeObserver as any;

// 4) IntersectionObserver mock
class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

if (!globalThis.IntersectionObserver)
  globalThis.IntersectionObserver = MockIntersectionObserver as any;

// 5) matchMedia mock for components relying on it
if (typeof window !== "undefined" && !("matchMedia" in window)) {
  // @ts-expect-error - test environment shim
  window.matchMedia = () => ({
    matches: false,
    media: "",
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}
