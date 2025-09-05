import * as framer from 'framer-plugin';
import type { ToolParams } from '../../../shared/types';

export async function get(params: ToolParams['selection.get']) {
    const selection = await framer.getSelection();
    return { nodeIds: selection.map(node => node.id) };
}

export async function set(params: ToolParams['selection.set']) {
    // setSelection takes nodeIds array, not node objects
    await framer.setSelection(params.nodeIds);
    return { ok: true };
}