import {
  createFile,
  readFile,
  updateFile,
  deleteFile,
  getFileVersions,
  subscribe,
} from '../src/codefiles';
import { CodeFile } from '@shared/types';

describe('codefiles CRUD and subscriptions', () => {
  it('creates, reads, updates and deletes files', () => {
    const file = createFile('foo.ts');
    const byId = readFile({ fileId: file.id });
    const byPath = readFile({ path: 'foo.ts' });
    expect(byId).toEqual(file);
    expect(byPath).toEqual(file);

    updateFile({ fileId: file.id, code: 'export const x = 1;\n' });
    const updated = readFile({ fileId: file.id });
    expect(updated?.code).toBe('export const x = 1;\n');

    const versions = getFileVersions({ fileId: file.id });
    expect(versions.length).toBe(2);

    const deleted = deleteFile({ fileId: file.id });
    expect(deleted).toBe(true);
    expect(readFile({ fileId: file.id })).toBeUndefined();
  });

  it('invokes subscription callbacks on update and delete', () => {
    const file = createFile('bar.ts');
    const events: Array<CodeFile | null> = [];
    const unsub = subscribe(file.id, (f) => events.push(f));

    updateFile({ fileId: file.id, code: '1' });
    deleteFile({ fileId: file.id });

    // First event from update with new code
    expect(events[0]?.code).toBe('1');
    // Second event from delete should be null
    expect(events[1]).toBeNull();

    // Clean up subscription
    unsub();
  });
});
