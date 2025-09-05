import { z } from 'zod';
import { toolSchemas } from './schemas';

/**
 * Style variations supported for fonts; mirrors CSS `font-style` values.
 */
export type FontStyle = 'normal' | 'italic';

/**
 * Describes a font used in text nodes or styling information.
 */
export interface Font {
  /** Font family name, e.g., "Inter". */
  family: string;
  /** Numeric weight following CSS `font-weight` conventions (100–900). */
  weight: number;
  /** Style variant of the font. */
  style: FontStyle;
}

/**
 * Metadata describing a symbol exported from a code file.
 */
export interface CodeFileExport {
  /** Name of the exported symbol. */
  name: string;
  /** Path to the file where the export originates, relative to the project. */
  path: string;
}

/**
 * Snapshot of a code file's contents at a specific point in time.
 * Used by `code.getFileVersions` and related tooling.
 */
export interface CodeFileVersion {
  /** Source code stored for this version. */
  code: string;
  /** Unix timestamp in milliseconds when the version was saved. */
  timestamp: number;
}

/**
 * Representation of a code file managed through the `code.*` MCP tools.
 */
export interface CodeFile {
  /** Unique identifier for the file. */
  id: string;
  /** Path to the file within the project workspace. */
  path: string;
  /** Current source code contents. */
  code: string;
  /** Exported symbols declared in this file. */
  exports: CodeFileExport[];
  /**
   * Chronological history of file contents, oldest first; new versions are appended.
   */
  versions: CodeFileVersion[];
}

/**
 * Maps each tool name to the parameters expected by its Zod schema.
 * Keeps compile-time types aligned with runtime `toolSchemas` definitions.
 */
export type ToolParams = {
  [K in keyof typeof toolSchemas]: z.infer<(typeof toolSchemas)[K]>;
};
