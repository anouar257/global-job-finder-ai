/**
 * This file includes polyfills needed by Angular and is loaded before the app.
 * You can add your own extra polyfills to this file.
 */

// Polyfill for global object (required for some libraries like SockJS)
(globalThis as any).global = globalThis;
(window as any).global = window;

// Polyfill for process object (required for some Node.js libraries)
if (typeof (globalThis as any).process === 'undefined') {
  (globalThis as any).process = { env: {} };
}

if (typeof (window as any).process === 'undefined') {
  (window as any).process = { env: {} };
}

// Polyfill for Buffer (if needed)
if (typeof (globalThis as any).Buffer === 'undefined') {
  (globalThis as any).Buffer = undefined;
}
