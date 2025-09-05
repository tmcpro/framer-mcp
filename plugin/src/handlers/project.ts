import * as framer from 'framer-plugin';
import type { ToolParams } from '../../../shared/types';

export async function getInfo(params: ToolParams['project.getInfo']) {
    const info = await framer.getProjectInfo();
    return { project: { id: info.id, name: info.name } };
}
