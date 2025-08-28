import '@testing-library/jest-dom';

// Mock ResizeObserver for Recharts and Headless UI
global.ResizeObserver = class ResizeObserver {
  constructor(cb: any) {
    this.cb = cb;
  }
  observe() {
    // Provide a more complete mock that includes width/height for Recharts
    const mockEntry = {
      target: { getBoundingClientRect: () => ({ width: 800, height: 400 }) },
      borderBoxSize: { inlineSize: 800, blockSize: 400 },
      contentBoxSize: { inlineSize: 800, blockSize: 400 },
      contentRect: { width: 800, height: 400 }
    };
    this.cb([mockEntry], this);
  }
  unobserve() {}
  disconnect() {}
  cb: any;
};

// Suppress Apollo Client deprecation warnings in tests
const originalWarn = console.warn;
console.warn = (message: any, ...args: any[]) => {
  if (
    typeof message === 'string' && 
    (message.includes('addTypename') || 
     message.includes('canonizeResults') ||
     message.includes('apollo.dev/c/err'))
  ) {
    return; // Suppress Apollo deprecation warnings
  }
  originalWarn(message, ...args);
};
