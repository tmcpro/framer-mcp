import { nanoid } from 'nanoid';
import { NodeAttributes } from '@shared/tools';

export interface Node {
  id: string;
  type: 'frame' | 'text' | 'image' | 'node';
  parentId: string | null;
  children: string[];
  attrs: NodeAttributes;
  text?: string;
}

const store = new Map<string, Node>();

export function resetStore(): void {
  store.clear();
}

export function createFrame(attrs: NodeAttributes = {}, parentId?: string): Node {
  return createNode('frame', parentId, attrs);
}

export function addText(parentId: string | undefined, text: string, attrs: NodeAttributes = {}): Node {
  const node = createNode('text', parentId, attrs);
  node.text = text;
  return node;
}

function createNode(type: Node['type'], parentId: string | undefined, attrs: NodeAttributes): Node {
  const id = nanoid();
  const node: Node = { id, type, parentId: parentId ?? null, children: [], attrs: { ...attrs } };
  store.set(id, node);
  if (parentId) {
    const parent = store.get(parentId);
    parent?.children.push(id);
  }
  return node;
}

export function getNode(id: string): Node | undefined {
  return store.get(id);
}

export function setText(nodeId: string, text: string): void {
  const node = store.get(nodeId);
  if (!node || node.type !== 'text') {
    throw new Error('Node not found or not text');
  }
  node.text = text;
}

export function setAttributes(nodeId: string, attrs: NodeAttributes): void {
  const node = store.get(nodeId);
  if (!node) {
    throw new Error('Node not found');
  }
  node.attrs = { ...node.attrs, ...attrs };
}

export function removeNode(nodeId: string): void {
  const node = store.get(nodeId);
  if (!node) return;
  for (const childId of [...node.children]) {
    removeNode(childId);
  }
  if (node.parentId) {
    const parent = store.get(node.parentId);
    if (parent) {
      parent.children = parent.children.filter(id => id !== nodeId);
    }
  }
  store.delete(nodeId);
}

export function getDescendants(nodeId: string): Node[] {
  const result: Node[] = [];
  const start = store.get(nodeId);
  if (!start) return result;
  const walk = (id: string): void => {
    const current = store.get(id);
    if (!current) return;
    for (const childId of current.children) {
      const child = store.get(childId);
      if (child) {
        result.push(child);
        walk(child.id);
      }
    }
  };
  walk(nodeId);
  return result;
}

export function findByName(name: string): Node[] {
  const result: Node[] = [];
  for (const node of store.values()) {
    if (node.attrs.name === name) {
      result.push(node);
    }
  }
  return result;
}

export function reparentNode(nodeId: string, newParentId: string, index?: number): void {
  const node = store.get(nodeId);
  const newParent = store.get(newParentId);
  if (!node || !newParent) {
    throw new Error('Node or parent not found');
  }
  if (node.parentId) {
    const oldParent = store.get(node.parentId);
    if (oldParent) {
      oldParent.children = oldParent.children.filter(id => id !== nodeId);
    }
  }
  node.parentId = newParentId;
  const insertIndex = index ?? newParent.children.length;
  newParent.children.splice(insertIndex, 0, nodeId);
}

export function getChildren(parentId: string | null): Node[] {
  const result: Node[] = [];
  for (const node of store.values()) {
    if (node.parentId === parentId) {
      result.push(node);
    }
  }
  return result;
}
