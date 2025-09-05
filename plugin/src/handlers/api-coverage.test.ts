import { describe, it, expect, vi } from 'vitest';
import { dispatch } from './index';
import * as fs from 'fs';
import * as path from 'path';
import { toolSchemas } from '../../../shared/schemas';

// Stub the 'framer' module used by handlers
vi.mock('framer', () => ({ __esModule: true }));

// Extract all API function names from api-docs.md
const docsPath = path.join(__dirname, '../../../api-docs.md');
const docs = fs.readFileSync(docsPath, 'utf8');
const apiRegex = /\*\*([a-zA-Z0-9_]+)\(\)\*\*/g;
const docApiNames = Array.from(docs.matchAll(apiRegex), m => m[1]);
const toolApiNames = Object.keys(toolSchemas);
const apiNames = Array.from(new Set([...docApiNames, ...toolApiNames]));

describe('API coverage', () => {
  it('has dispatch stubs for all documented APIs', async () => {
    for (const name of apiNames) {
      const res = await dispatch({ tool: name, params: { __bogus: true } });
      expect(res.ok).toBe(false);
      // Expect either not implemented or parameter validation error
      const errCode = (res as any).error.code;
      expect(['NOT_IMPLEMENTED', 'BAD_REQUEST']).toContain(errCode);
    }
  });
});
