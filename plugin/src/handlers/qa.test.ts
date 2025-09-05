import { describe, it, expect, vi, beforeEach } from 'vitest';
import { listIssues, scoreDesign } from './qa';
import { qaSchemas } from '../../../shared/schemas';

vi.mock('framer', () => ({
  __esModule: true,
  getAllNodes: vi.fn(async () => [
    { id: 'img1', type: 'ImageNode' },
    { id: 'txt1', type: 'TextNode', text: '' },
    { id: 'txt2', type: 'TextNode', text: 'Hello' },
  ]),
}));

describe('qa handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('listIssues detects common problems', async () => {
    const res = await listIssues({});
    const parsed = qaSchemas.listIssues.parse(res);
    expect(parsed.issues.find(i => i.code === 'MISSING_ALT')).toBeTruthy();
    expect(parsed.issues.find(i => i.code === 'EMPTY_TEXT')).toBeTruthy();
  });

  it('scoreDesign aggregates issues into a score', async () => {
    const res = await scoreDesign({});
    const parsed = qaSchemas.scoreDesign.parse(res);
    expect(parsed.score).toBeLessThan(100);
    expect(parsed.breakdown.a11y).toBeLessThan(100);
    expect(parsed.breakdown.type).toBeLessThan(100);
  });
});
