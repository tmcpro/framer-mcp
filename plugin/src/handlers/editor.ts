import * as framer from 'framer-plugin';
import type { ToolParams } from '../../../shared/types';

export async function zoomIntoView(params: ToolParams['editor.zoomIntoView']) {
    // zoomIntoView takes nodeId or array of nodeIds
    await framer.zoomIntoView(params.nodeId);
    return { ok: true };
}

export async function notify(params: ToolParams['editor.notify']) {
    await framer.notify(params.message, { timeout: params.durationMs });
    return { ok: true };
}