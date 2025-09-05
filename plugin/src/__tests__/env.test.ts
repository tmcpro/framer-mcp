import { describe, it, expect } from 'vitest';

describe('environment', () => {
  it('VITE_SERVER_BASE_URL is defined', () => {
    expect(import.meta.env.VITE_SERVER_BASE_URL).toBeDefined();
  });
});
