import { 
  resetStore,
  createFrame,
  addText,
  getNode,
  setText,
  setAttributes,
  removeNode,
  getDescendants,
  findByName
} from '../src/nodes';
import { canDrop, moveNode } from '../src/dragdrop';

describe('node CRUD and queries', () => {
  beforeEach(() => {
    resetStore();
  });

  it('creates nodes and maintains hierarchy', () => {
    const root = createFrame({ name: 'root' });
    const child = addText(root.id, 'hello');
    expect(getNode(child.id)?.parentId).toBe(root.id);
    expect(getNode(root.id)?.children).toContain(child.id);
  });

  it('updates text and attributes', () => {
    const frame = createFrame({});
    const textNode = addText(frame.id, 'a');
    setText(textNode.id, 'b');
    setAttributes(frame.id, { x: 10 });
    expect(getNode(textNode.id)?.text).toBe('b');
    expect(getNode(frame.id)?.attrs.x).toBe(10);
  });

  it('queries descendants and by name', () => {
    const root = createFrame({ name: 'root' });
    const child = createFrame({ name: 'child' }, root.id);
    const leaf = addText(child.id, 'hi', { name: 'leaf' });
    const descendants = getDescendants(root.id).map(n => n.id);
    expect(descendants).toEqual(expect.arrayContaining([child.id, leaf.id]));
    const named = findByName('leaf').map(n => n.id);
    expect(named).toEqual([leaf.id]);
  });

  it('removes nodes recursively', () => {
    const root = createFrame({ name: 'root' });
    const child = createFrame({}, root.id);
    removeNode(root.id);
    expect(getNode(root.id)).toBeUndefined();
    expect(getNode(child.id)).toBeUndefined();
  });
});

describe('drag and drop utilities', () => {
  beforeEach(() => {
    resetStore();
  });

  it('moves node between parents', () => {
    const p1 = createFrame({ name: 'p1' });
    const p2 = createFrame({ name: 'p2' });
    const child = addText(p1.id, 'txt');
    expect(canDrop(child.id, p2.id)).toBe(true);
    expect(moveNode(child.id, p2.id)).toBe(true);
    expect(getNode(child.id)?.parentId).toBe(p2.id);
    expect(getNode(p1.id)?.children).not.toContain(child.id);
    expect(getNode(p2.id)?.children).toContain(child.id);
  });

  it('prevents dropping into descendant', () => {
    const root = createFrame({ name: 'root' });
    const child = createFrame({ name: 'child' }, root.id);
    const grand = addText(child.id, 'g');
    expect(canDrop(root.id, grand.id)).toBe(false);
    expect(moveNode(root.id, grand.id)).toBe(false);
    expect(getNode(root.id)?.parentId).toBeNull();
  });
});
