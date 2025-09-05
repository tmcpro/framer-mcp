import { nanoid } from 'nanoid';
import { CodeFile, CodeFileVersion } from '@shared/types';

// In-memory stores
const filesById = new Map<string, CodeFile>();
const filesByPath = new Map<string, CodeFile>();
const subscribers = new Map<string, Set<(file: CodeFile | null) => void>>();

function makeTemplate(template: 'component' | 'override' | 'empty' = 'empty'): string {
  switch (template) {
    case 'component':
      return 'export default function Component() {\n  return null;\n}\n';
    case 'override':
      return 'export function override(props: any) {\n  return props;\n}\n';
    default:
      return '';
  }
}

function notify(fileId: string, file: CodeFile | null): void {
  const subs = subscribers.get(fileId);
  if (!subs) return;
  for (const cb of subs) {
    try {
      cb(file);
    } catch (err) {
      // ignore callback errors
    }
  }
}

export function createFile(path: string, template: 'component' | 'override' | 'empty' = 'empty'): CodeFile {
  if (filesByPath.has(path)) {
    throw new Error('File already exists');
  }
  const code = makeTemplate(template);
  const file: CodeFile = {
    id: nanoid(),
    path,
    code,
    exports: [],
    versions: [],
  };
  const version: CodeFileVersion = { code, timestamp: Date.now() };
  file.versions.push(version);
  filesById.set(file.id, file);
  filesByPath.set(path, file);
  return file;
}

export function readFile(opts: { fileId?: string; path?: string }): CodeFile | undefined {
  if (opts.fileId) return filesById.get(opts.fileId);
  if (opts.path) return filesByPath.get(opts.path);
  return undefined;
}

export function updateFile(opts: { fileId?: string; path?: string; code: string }): CodeFile {
  const file = opts.fileId
    ? filesById.get(opts.fileId)
    : opts.path
    ? filesByPath.get(opts.path)
    : undefined;
  if (!file) {
    throw new Error('File not found');
  }
  file.code = opts.code;
  const version: CodeFileVersion = { code: opts.code, timestamp: Date.now() };
  file.versions.push(version);
  notify(file.id, file);
  return file;
}

export function deleteFile(opts: { fileId?: string; path?: string }): boolean {
  const file = opts.fileId
    ? filesById.get(opts.fileId)
    : opts.path
    ? filesByPath.get(opts.path)
    : undefined;
  if (!file) {
    return false;
  }
  filesById.delete(file.id);
  filesByPath.delete(file.path);
  notify(file.id, null);
  subscribers.delete(file.id);
  return true;
}

export function getFileVersions(opts: { fileId?: string; path?: string }): CodeFileVersion[] {
  const file = opts.fileId
    ? filesById.get(opts.fileId)
    : opts.path
    ? filesByPath.get(opts.path)
    : undefined;
  return file ? [...file.versions] : [];
}

export function subscribe(fileId: string, cb: (file: CodeFile | null) => void): () => void {
  const set = subscribers.get(fileId) || new Set();
  set.add(cb);
  subscribers.set(fileId, set);
  return () => {
    const s = subscribers.get(fileId);
    if (!s) return;
    s.delete(cb);
    if (s.size === 0) {
      subscribers.delete(fileId);
    }
  };
}
