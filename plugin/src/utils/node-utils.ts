import * as framer from 'framer';

/**
 * Utility functions for working with Framer nodes that handle
 * the asynchronous nature of the Canvas API properly
 */

/**
 * Traverse up the node hierarchy to find a node that matches a predicate
 */
export async function findAncestor(
    nodeId: string, 
    predicate: (node: framer.CanvasNode) => boolean
): Promise<framer.CanvasNode | null> {
    let currentNode = await framer.getNode(nodeId);
    
    while (currentNode) {
        if (predicate(currentNode)) {
            return currentNode;
        }
        const parent = await framer.getParent(currentNode.id);
        currentNode = parent;
    }
    
    return null;
}

/**
 * Find all descendants of a node that match a predicate
 */
export async function findDescendants(
    nodeId: string, 
    predicate: (node: framer.CanvasNode) => boolean
): Promise<framer.CanvasNode[]> {
    const results: framer.CanvasNode[] = [];
    const children = await framer.getChildren(nodeId);
    
    for (const child of children) {
        if (predicate(child)) {
            results.push(child);
        }
        // Recursively search children
        const descendantResults = await findDescendants(child.id, predicate);
        results.push(...descendantResults);
    }
    
    return results;
}

/**
 * Get the full path of a node (e.g., "Page/Section/Component")
 */
export async function getNodePath(nodeId: string): Promise<string> {
    const path: string[] = [];
    let currentNode = await framer.getNode(nodeId);
    
    while (currentNode) {
        path.unshift(currentNode.name || currentNode.type);
        const parent = await framer.getParent(currentNode.id);
        currentNode = parent;
    }
    
    return path.join('/');
}

/**
 * Find a node by its path (e.g., "Page/Section/Component")
 * This implements the findByPath functionality mentioned in scope
 */
export async function findNodeByPath(path: string): Promise<string | null> {
    const pathParts = path.split('/');
    if (pathParts.length === 0) return null;
    
    // Start from canvas root
    const root = await framer.getCanvasRoot();
    let currentNode = root;
    
    // Traverse down the path
    for (let i = 0; i < pathParts.length; i++) {
        const targetName = pathParts[i];
        const children = await framer.getChildren(currentNode.id);
        
        // Find child with matching name
        const matchingChild = children.find(child => 
            child.name === targetName || child.type === targetName
        );
        
        if (!matchingChild) {
            return null; // Path not found
        }
        
        currentNode = matchingChild;
    }
    
    return currentNode.id;
}

/**
 * Ensure a node supports a specific capability before performing operations
 */
export async function validateNodeCapability(
    nodeId: string, 
    capability: 'text' | 'children' | 'backgroundImage'
): Promise<boolean> {
    const node = await framer.getNode(nodeId);
    if (!node) return false;
    
    switch (capability) {
        case 'text':
            return framer.isTextNode(node);
        case 'children':
            return framer.supportsChildren(node);
        case 'backgroundImage':
            return framer.supportsBackgroundImage(node);
        default:
            return false;
    }
}