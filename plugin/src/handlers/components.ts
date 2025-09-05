import * as framer from 'framer-plugin';
import type { ToolParams } from '../../../shared/types';

async function getComponentRegistry() {
    try {
        // Use the official API to get components
        const registry = await framer.getComponentRegistry();
        return registry.map((c: any) => ({
            name: c.name,
            // Normalize to insertUrl for external consumers
            insertUrl: c.insertUrl || c.insertURL,
        }));
    } catch (error) {
        console.warn('Failed to get component registry:', error);
        return [];
    }
}

export async function list(params: ToolParams['components.list']) {
    const components = await getComponentRegistry();
    return { components };
}

export async function insertByUrl(params: ToolParams['components.insertByUrl']) {
    const componentConfig = {
        url: params.insertUrl,
        attributes: params.attrs || {},
    };

    const node = await framer.addComponentInstance(componentConfig);

    if (params.parentId) {
        await framer.setParent(node.id, params.parentId);
    }

    if (params.props) {
        await framer.setComponentProps(node.id, params.props);
    }

    return { node: { id: node.id, type: 'ComponentInstance' } };
}

export async function insertByName(params: ToolParams['components.insertByName']) {
    const registry = await getComponentRegistry();
    const component = registry.find((c: any) => c.name === params.name);
    if (!component) throw new Error(`Component with name '${params.name}' not found.`);

    const componentConfig = {
        url: component.insertUrl,
        attributes: params.attrs || {},
    };

    const node = await framer.addComponentInstance(componentConfig);

    if (params.parentId) {
        await framer.setParent(node.id, params.parentId);
    }

    if (params.props) {
        await framer.setComponentProps(node.id, params.props);
    }

    return { node: { id: node.id, type: 'ComponentInstance' } };
}
