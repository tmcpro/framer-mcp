import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('framer', () => ({
  __esModule: true,
  createFrameNode: vi.fn(async () => ({ id: 'frame123', name: 'Frame 123' })),
  setParent: vi.fn(),
  showUI: vi.fn(),
  hideUI: vi.fn(),
  closePlugin: vi.fn(),
  setMenu: vi.fn(),
  showContextMenu: vi.fn(),
}));

import * as framer from 'framer-plugin';
import { dispatch } from './index';

describe('dispatch handler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns not implemented for unknown tool', async () => {
    const res = await dispatch({ id: '1', tool: 'unknown.tool', params: {} });
    expect(res).toEqual({
      ok: false,
      error: { code: 'NOT_IMPLEMENTED', message: "Tool 'unknown.tool' not implemented." }
    });
  });

  it('validates params schema', async () => {
    const res = await dispatch({
      id: '1',
      tool: 'nodes.setText',
      params: { nodeId: 123, text: 'test' } as any,
    });
    expect(res.ok).toBe(false);
    expect(res.error?.code).toBe('BAD_REQUEST');
  });

  it('invokes handler and returns success result', async () => {
    const res = await dispatch({
      id: '1',
      tool: 'nodes.createFrame',
      params: {},
    });
    expect(res.ok).toBe(true);
    expect(res.result).toEqual({
      node: { id: 'frame123', type: 'FrameNode', name: 'Frame 123' }
    });
    expect(framer.createFrameNode).toHaveBeenCalled();
  });

  it('dispatches ui.showUI', async () => {
    const res = await dispatch({
      id: '1',
      tool: 'ui.showUI',
      params: { width: 100 },
    });
    expect(res.ok).toBe(true);
    expect(framer.showUI).toHaveBeenCalledWith({ width: 100 });
  });

  it('handles handler errors', async () => {
    (framer.createFrameNode as any).mockRejectedValueOnce(new Error('fail'));
    const res = await dispatch({
      id: '1',
      tool: 'nodes.createFrame',
      params: {},
    });
    expect(res.ok).toBe(false);
    expect(res.error?.code).toBe('INTERNAL');
  });
});
