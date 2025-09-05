import { getNode, reparentNode } from './nodes';

export function canDrop(nodeId: string, targetParentId: string): boolean {
  if (nodeId === targetParentId) return false;
  let current = getNode(targetParentId);
  while (current) {
    if (current.id === nodeId) return false;
    current = current.parentId ? getNode(current.parentId) : undefined;
  }
  return true;
}

export function moveNode(nodeId: string, targetParentId: string, index?: number): boolean {
  if (!canDrop(nodeId, targetParentId)) return false;
  try {
    reparentNode(nodeId, targetParentId, index);
    return true;
  } catch {
    return false;
  }
}
