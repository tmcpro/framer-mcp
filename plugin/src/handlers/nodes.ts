import * as framer from 'framer-plugin';
import type { ToolParams } from '../../../shared/types';

type NodeAttributes = ToolParams['nodes.setAttributes']['attrs'];

// A helper to normalize attributes for Framer API
function normalizeAttributes(attrs: NodeAttributes): NodeAttributes {
    // In a real scenario, you might need to transform properties
    // (e.g., color names to hex values). For now, we pass them directly.
    return attrs;
}

export async function createFrame(params: ToolParams['nodes.createFrame']) {
    // Create frame node
    const node = await framer.createFrameNode(params.attrs || {});
    
    // Set parent if specified  
    if (params.parentId) {
        await framer.setParent(node.id, params.parentId);
    }
    
    return { node: { id: node.id, type: 'FrameNode', name: node.name } };
}

export async function addText(params: ToolParams['nodes.addText']) {
    // Create text node first
    const node = await framer.addText(params.text);
    
    // Set parent if specified
    if (params.parentId) {
        await framer.setParent(node.id, params.parentId);
    }
    
    // Apply attributes if specified
    if (params.attrs) {
        const attrs = normalizeAttributes(params.attrs);
        await framer.setAttributes(node.id, attrs);
    }
    
    return { node: { id: node.id, type: 'TextNode' } };
}

export async function setText(params: ToolParams['nodes.setText']) {
    // Verify the node is a text node using trait function
    const node = await framer.getNode(params.nodeId);
    if (!node) throw new Error(`Node with id ${params.nodeId} not found.`);
    if (!framer.isTextNode(node)) {
        throw new Error(`Node with id ${params.nodeId} is not a text node.`);
    }
    
    if (typeof (node as any).setText === 'function') {
        // Newer API exposes a node-level setter
        await (node as any).setText(params.text);
    } else {
        // Fallback for older Framer versions that operate on selection
        const originalSelection = await framer.getSelection();
        await framer.setSelection([params.nodeId]);
        await framer.setText(params.text);
        await framer.setSelection(originalSelection.map(node => node.id));
    }
    return { ok: true };
}

export async function addImageFromUrl(params: ToolParams['nodes.addImageFromUrl']) {
    const imageResponse = await fetch(params.url);
    if (!imageResponse.ok) throw new Error(`Failed to fetch image from ${params.url}`);
    const imageBlob = await imageResponse.blob();
    
    // Upload image and get asset
    const imageAsset = await framer.uploadImage(imageBlob);
    
    // Add image to canvas
    const node = await framer.addImage(imageAsset);

    // Apply fit if provided
    if (params.fit) {
        if (typeof (node as any).setImageSizingMode === 'function') {
            await (node as any).setImageSizingMode(params.fit);
        } else {
            await framer.setAttributes(node.id, { imageSizingMode: params.fit });
        }
    }
    
    // Set parent if specified
    if (params.parentId) {
        await framer.setParent(node.id, params.parentId);
    }
    
    // Apply attributes if specified
    if (params.attrs) {
        const attrs = normalizeAttributes(params.attrs);
        await framer.setAttributes(node.id, attrs);
    }

    return { node: { id: node.id, type: 'ImageNode' } };
}

export async function addSvg(params: ToolParams['nodes.addSvg']) {
    // Add SVG to canvas
    const node = await framer.addSvg(params.svg);
    
    // Set parent if specified
    if (params.parentId) {
        await framer.setParent(node.id, params.parentId);
    }
    
    // Apply attributes if specified
    if (params.attrs) {
        const attrs = normalizeAttributes(params.attrs);
        await framer.setAttributes(node.id, attrs);
    }
    
    return { node: { id: node.id, type: 'VectorNode' } };
}

export async function setAttributes(params: ToolParams['nodes.setAttributes']) {
    const attrs = normalizeAttributes(params.attrs);
    await framer.setAttributes(params.nodeId, attrs);
    return { ok: true };
}

export async function getNode(params: ToolParams['nodes.getNode']) {
    const node = await framer.getNode(params.nodeId);
    if (!node) throw new Error(`Node with id ${params.nodeId} not found.`);
    
    // Get node rectangle for position/size info
    const rect = await framer.getRect(params.nodeId);
    
    return { 
        node: { 
            id: node.id, 
            type: node.type, 
            name: node.name,
            attrs: {
                x: rect.x,
                y: rect.y, 
                width: rect.width,
                height: rect.height,
                // Only include safe attributes, not the entire node object
                ...(node.name && { name: node.name })
            }
        } 
    };
}

export async function remove(params: ToolParams['nodes.remove']) {
    await framer.removeNode(params.nodeId);
    return { ok: true };
}

export async function duplicate(params: ToolParams['nodes.duplicate']) {
    const newNode = await framer.cloneNode(params.nodeId);
    
    // Set parent if specified
    if (params.parentId) {
        await framer.setParent(newNode.id, params.parentId);
    }
    
    return { node: { id: newNode.id } };
}