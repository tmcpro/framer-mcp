import { zodToJsonSchema } from 'zod-to-json-schema';
import { toolSchemas } from './schemas';
import type { ToolName } from './tools';

export interface ToolSpec {
  description: string;
  paramsSchema: any;
  resultSchema: any;
  examples: { params: any; result: any }[];
  errors: { code: string; message: string }[];
}

const toJson = (schema: any) => zodToJsonSchema(schema, { target: 'jsonSchema7' });

const okSchema = {
  type: 'object',
  properties: { ok: { const: true } },
  required: ['ok'],
  additionalProperties: false,
};

const nodeSchema = (type?: string) => ({
  type: 'object',
  properties: {
    node: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        ...(type ? { type: { const: type } } : {}),
      },
      required: ['id', ...(type ? ['type'] : [])],
      additionalProperties: false,
    },
  },
  required: ['node'],
  additionalProperties: false,
});

const nodeIdsSchema = {
  type: 'object',
  properties: {
    nodeIds: { type: 'array', items: { type: 'string' } },
  },
  required: ['nodeIds'],
  additionalProperties: false,
};

const componentsListSchema = {
  type: 'object',
  properties: {
    components: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          insertUrl: { type: 'string' },
        },
        required: ['name', 'insertUrl'],
        additionalProperties: false,
      },
    },
  },
  required: ['components'],
  additionalProperties: false,
};

const projectInfoSchema = {
  type: 'object',
  properties: {
    project: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
      },
      required: ['id', 'name'],
      additionalProperties: false,
    },
  },
  required: ['project'],
  additionalProperties: false,
};

const fileIdPathSchema = {
  type: 'object',
  properties: {
    fileId: { type: 'string' },
    path: { type: 'string' },
  },
  required: ['fileId', 'path'],
  additionalProperties: false,
};

const codeStringSchema = {
  type: 'object',
  properties: {
    code: { type: 'string' },
  },
  required: ['code'],
  additionalProperties: false,
};

const versionsSchema = {
  type: 'object',
  properties: {
    versions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          createdAt: { type: 'number' },
          createdBy: { type: 'string' },
          content: { type: 'string' },
        },
        required: ['id', 'name', 'createdAt', 'createdBy', 'content'],
        additionalProperties: false,
      },
    },
  },
  required: ['versions'],
  additionalProperties: false,
};

const diagnosticsSchema = {
  type: 'object',
  properties: {
    errors: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          line: { type: 'number' },
          message: { type: 'string' },
        },
        required: ['line', 'message'],
        additionalProperties: false,
      },
    },
  },
  required: ['errors'],
  additionalProperties: false,
};

const qaIssuesSchema = {
  type: 'object',
  properties: {
    issues: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          code: { type: 'string' },
          nodeId: { type: 'string' },
          message: { type: 'string' },
          severity: { type: 'string', enum: ['info', 'warning', 'critical'] },
        },
        required: ['code', 'message', 'severity'],
        additionalProperties: false,
      },
    },
  },
  required: ['issues'],
  additionalProperties: false,
};

const qaScoreSchema = {
  type: 'object',
  properties: {
    score: { type: 'number' },
    breakdown: {
      type: 'object',
      properties: {
        a11y: { type: 'number' },
        layout: { type: 'number' },
        type: { type: 'number' },
        imagery: { type: 'number' },
        responsive: { type: 'number' },
        seo: { type: 'number' },
      },
      required: ['a11y', 'layout', 'type', 'imagery', 'responsive', 'seo'],
      additionalProperties: false,
    },
  },
  required: ['score', 'breakdown'],
  additionalProperties: false,
};

// CMS schemas
const cmsCollectionSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    slug: { type: 'string' },
    description: { type: 'string' },
  },
  required: ['id', 'name', 'slug'],
  additionalProperties: false,
};

const cmsItemSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    collectionId: { type: 'string' },
    data: { type: 'object' },
    createdAt: { type: 'string' },
    updatedAt: { type: 'string' },
  },
  required: ['id', 'collectionId', 'data'],
  additionalProperties: false,
};

const cmsFieldSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    type: { type: 'string' },
    required: { type: 'boolean' },
    options: { type: 'object' },
  },
  required: ['id', 'name', 'type'],
  additionalProperties: false,
};

const cmsRedirectSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    from: { type: 'string' },
    to: { type: 'string' },
    statusCode: { type: 'number' },
  },
  required: ['id', 'from', 'to', 'statusCode'],
  additionalProperties: false,
};

const cmsVersionSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    createdAt: { type: 'string' },
    isPublished: { type: 'boolean' },
  },
  required: ['id', 'name', 'createdAt', 'isPublished'],
  additionalProperties: false,
};

const cmsSuccessSchema = {
  type: 'object',
  properties: {
    success: { const: true },
  },
  required: ['success'],
  additionalProperties: false,
};

export const toolManifest: Record<ToolName, ToolSpec> = {
  'nodes.createFrame': {
    description: 'Create a new frame on the canvas.',
    paramsSchema: toJson(toolSchemas['nodes.createFrame']),
    resultSchema: nodeSchema('FrameNode'),
    examples: [
      {
        params: { attrs: { width: 200, height: 100 } },
        result: { node: { id: '1', type: 'FrameNode' } },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Parent node not found' }],
  },
  'nodes.addText': {
    description: 'Add a text node.',
    paramsSchema: toJson(toolSchemas['nodes.addText']),
    resultSchema: nodeSchema('TextNode'),
    examples: [
      {
        params: { text: 'Hello' },
        result: { node: { id: '2', type: 'TextNode' } },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'text is required' }],
  },
  'nodes.setText': {
    description: 'Update text content of a node.',
    paramsSchema: toJson(toolSchemas['nodes.setText']),
    resultSchema: okSchema,
    examples: [
      {
        params: { nodeId: '2', text: 'Updated' },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Node not found' }],
  },
  'nodes.addImageFromUrl': {
    description: 'Insert an image from a remote URL.',
    paramsSchema: toJson(toolSchemas['nodes.addImageFromUrl']),
    resultSchema: nodeSchema('ImageNode'),
    examples: [
      {
        params: { url: 'https://example.com/cat.png' },
        result: { node: { id: '3', type: 'ImageNode' } },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid image URL' }],
  },
  'nodes.addSvg': {
    description: 'Add an SVG vector to the canvas.',
    paramsSchema: toJson(toolSchemas['nodes.addSvg']),
    resultSchema: nodeSchema('VectorNode'),
    examples: [
      {
        params: { svg: '<svg></svg>' },
        result: { node: { id: '4', type: 'VectorNode' } },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid SVG markup' }],
  },
  'nodes.setAttributes': {
    description: 'Apply attributes to an existing node.',
    paramsSchema: toJson(toolSchemas['nodes.setAttributes']),
    resultSchema: okSchema,
    examples: [
      {
        params: { nodeId: '1', attrs: { x: 10 } },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Node not found' }],
  },
  'nodes.getNode': {
    description: 'Retrieve a node\'s basic information.',
    paramsSchema: toJson(toolSchemas['nodes.getNode']),
    resultSchema: {
      type: 'object',
      properties: {
        node: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            type: { type: 'string' },
            name: { type: 'string' },
            attrs: {
              type: 'object',
              properties: {
                x: { type: 'number' },
                y: { type: 'number' },
                width: { type: 'number' },
                height: { type: 'number' },
                name: { type: 'string' },
              },
              additionalProperties: false,
            },
          },
          required: ['id', 'type'],
          additionalProperties: false,
        },
      },
      required: ['node'],
      additionalProperties: false,
    },
    examples: [
      {
        params: { nodeId: '1' },
        result: { node: { id: '1', type: 'FrameNode' } },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Node not found' }],
  },
  'nodes.remove': {
    description: 'Remove a node from the canvas.',
    paramsSchema: toJson(toolSchemas['nodes.remove']),
    resultSchema: okSchema,
    examples: [
      {
        params: { nodeId: '1' },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Node not found' }],
  },
  'nodes.duplicate': {
    description: 'Duplicate an existing node.',
    paramsSchema: toJson(toolSchemas['nodes.duplicate']),
    resultSchema: nodeSchema(),
    examples: [
      {
        params: { nodeId: '1' },
        result: { node: { id: '5' } },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Node not found' }],
  },
  'selection.get': {
    description: 'Get the current selection.',
    paramsSchema: toJson(toolSchemas['selection.get']),
    resultSchema: nodeIdsSchema,
    examples: [
      {
        params: {},
        result: { nodeIds: ['1'] },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'Failed to read selection' }],
  },
  'selection.set': {
    description: 'Update the current selection.',
    paramsSchema: toJson(toolSchemas['selection.set']),
    resultSchema: okSchema,
    examples: [
      {
        params: { nodeIds: ['1', '2'] },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid node id' }],
  },
  'editor.zoomIntoView': {
    description: 'Zoom the canvas to show a node.',
    paramsSchema: toJson(toolSchemas['editor.zoomIntoView']),
    resultSchema: okSchema,
    examples: [
      {
        params: { nodeId: '1' },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Node not found' }],
  },
  'editor.notify': {
    description: 'Show a notification in the editor.',
    paramsSchema: toJson(toolSchemas['editor.notify']),
    resultSchema: okSchema,
    examples: [
      {
        params: { message: 'Hello' },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Message too long' }],
  },
  'ui.showUI': {
    description: 'Display the plugin UI.',
    paramsSchema: toJson(toolSchemas['ui.showUI']),
    resultSchema: okSchema,
    examples: [
      {
        params: { width: 200, height: 100 },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid position' }],
  },
  'ui.hideUI': {
    description: 'Hide the plugin UI.',
    paramsSchema: toJson(toolSchemas['ui.hideUI']),
    resultSchema: okSchema,
    examples: [
      {
        params: {},
        result: { ok: true },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'UI not visible' }],
  },
  'ui.closePlugin': {
    description: 'Close the plugin.',
    paramsSchema: toJson(toolSchemas['ui.closePlugin']),
    resultSchema: okSchema,
    examples: [
      {
        params: {},
        result: { ok: true },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'Failed to close plugin' }],
  },
  'ui.setMenu': {
    description: 'Define plugin menu items.',
    paramsSchema: toJson(toolSchemas['ui.setMenu']),
    resultSchema: okSchema,
    examples: [
      {
        params: { items: [{ label: 'Run', action: 'run' }] },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid menu structure' }],
  },
  'ui.showContextMenu': {
    description: 'Show a context menu.',
    paramsSchema: toJson(toolSchemas['ui.showContextMenu']),
    resultSchema: okSchema,
    examples: [
      {
        params: { items: [{ label: 'Copy', action: 'copy' }] },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'No menu items provided' }],
  },
  'ui.getCurrentUser': {
    description: 'Get information about the current user.',
    paramsSchema: toJson(toolSchemas['ui.getCurrentUser']),
    resultSchema: {
      type: 'object',
      properties: {
        user: {
          anyOf: [
            {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                email: { type: 'string' },
                avatar: { type: 'string' },
              },
              required: ['id', 'name'],
              additionalProperties: false,
            },
            { type: 'null' },
          ],
        },
      },
      required: ['user'],
      additionalProperties: false,
    },
    examples: [
      {
        params: {},
        result: { user: { id: 'user123', name: 'John Doe', email: 'john@example.com' } },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'Failed to get user info' }],
  },
  'ui.isAllowedTo': {
    description: 'Check if the current user is allowed to perform an action.',
    paramsSchema: toJson(toolSchemas['ui.isAllowedTo']),
    resultSchema: {
      type: 'object',
      properties: {
        allowed: { type: 'boolean' },
      },
      required: ['allowed'],
      additionalProperties: false,
    },
    examples: [
      {
        params: { action: 'edit' },
        result: { allowed: true },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid action' }],
  },
  'ui.makeDraggable': {
    description: 'Make a node draggable.',
    paramsSchema: toJson(toolSchemas['ui.makeDraggable']),
    resultSchema: okSchema,
    examples: [
      {
        params: { nodeId: 'node123' },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Node not found' }],
  },
  'ui.onDragComplete': {
    description: 'Set up a callback for when drag operation completes.',
    paramsSchema: toJson(toolSchemas['ui.onDragComplete']),
    resultSchema: okSchema,
    examples: [
      {
        params: { callback: 'handleDragComplete' },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid callback' }],
  },
  'ui.setAsActive': {
    description: 'Set a node as the active/focused element.',
    paramsSchema: toJson(toolSchemas['ui.setAsActive']),
    resultSchema: okSchema,
    examples: [
      {
        params: { nodeId: 'node123' },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Node not found' }],
  },
  'ui.subscribeToIsAllowedTo': {
    description: 'Subscribe to permission changes for an action.',
    paramsSchema: toJson(toolSchemas['ui.subscribeToIsAllowedTo']),
    resultSchema: okSchema,
    examples: [
      {
        params: { action: 'edit', callback: 'handlePermissionChange' },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid action or callback' }],
  },
  'ui.useIsAllowedTo': {
    description: 'Check if the current user is allowed to perform an action (React hook style).',
    paramsSchema: toJson(toolSchemas['ui.useIsAllowedTo']),
    resultSchema: {
      type: 'object',
      properties: {
        allowed: { type: 'boolean' },
      },
      required: ['allowed'],
      additionalProperties: false,
    },
    examples: [
      {
        params: { action: 'edit' },
        result: { allowed: true },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid action' }],
  },
  'components.insertByUrl': {
    description: 'Insert a component by its URL.',
    paramsSchema: toJson(toolSchemas['components.insertByUrl']),
    resultSchema: nodeSchema('ComponentInstance'),
    examples: [
      {
        params: { insertUrl: 'https://example.com/button.js' },
        result: { node: { id: '6', type: 'ComponentInstance' } },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Component not found' }],
  },
  'components.insertByName': {
    description: 'Insert a component by its name.',
    paramsSchema: toJson(toolSchemas['components.insertByName']),
    resultSchema: nodeSchema('ComponentInstance'),
    examples: [
      {
        params: { name: 'Button' },
        result: { node: { id: '7', type: 'ComponentInstance' } },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Component not found' }],
  },
  'components.list': {
    description: 'List available components.',
    paramsSchema: toJson(toolSchemas['components.list']),
    resultSchema: componentsListSchema,
    examples: [
      {
        params: {},
        result: { components: [{ name: 'Button', insertUrl: 'https://example.com/button.js' }] },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'Registry unavailable' }],
  },
  'project.getInfo': {
    description: 'Get basic project information.',
    paramsSchema: toJson(toolSchemas['project.getInfo']),
    resultSchema: projectInfoSchema,
    examples: [
      {
        params: {},
        result: { project: { id: 'p1', name: 'Untitled' } },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'Project info unavailable' }],
  },
  'code.createFile': {
    description: 'Create a new code file.',
    paramsSchema: toJson(toolSchemas['code.createFile']),
    resultSchema: fileIdPathSchema,
    examples: [
      {
        params: { path: 'component.tsx' },
        result: { fileId: 'f1', path: 'component.tsx' },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid path' }],
  },
  'code.readFile': {
    description: 'Read a code file.',
    paramsSchema: toJson(toolSchemas['code.readFile']),
    resultSchema: codeStringSchema,
    examples: [
      {
        params: { path: 'component.tsx' },
        result: { code: "export default 'hi';" },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'File not found' }],
  },
  'code.updateFile': {
    description: 'Replace the contents of a code file.',
    paramsSchema: toJson(toolSchemas['code.updateFile']),
    resultSchema: okSchema,
    examples: [
      {
        params: { path: 'component.tsx', code: "export default 'hi';" },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'File not found' }],
  },
  'code.getFileVersions': {
    description: 'List versions of a code file.',
    paramsSchema: toJson(toolSchemas['code.getFileVersions']),
    resultSchema: versionsSchema,
    examples: [
      {
        params: { path: 'component.tsx' },
        result: { versions: [{ id: 'v1', name: 'Initial', createdAt: 0, createdBy: 'me', content: '' }] },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'File not found' }],
  },
  'code.lintFile': {
    description: 'Run the linter on a code file.',
    paramsSchema: toJson(toolSchemas['code.lintFile']),
    resultSchema: diagnosticsSchema,
    examples: [
      {
        params: { path: 'component.tsx' },
        result: { errors: [] },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'File not found' }],
  },
  'code.typecheckFile': {
    description: 'Run type checking on a code file.',
    paramsSchema: toJson(toolSchemas['code.typecheckFile']),
    resultSchema: diagnosticsSchema,
    examples: [
      {
        params: { path: 'component.tsx' },
        result: { errors: [] },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'File not found' }],
  },
  'code.getContent': {
    description: 'Get the content of a code file.',
    paramsSchema: toJson(toolSchemas['code.getContent']),
    resultSchema: {
      type: 'object',
      properties: {
        content: { type: 'string' },
      },
      required: ['content'],
      additionalProperties: false,
    },
    examples: [
      {
        params: { path: 'component.tsx' },
        result: { content: "export default function Component() { return null; }" },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'File not found' }],
  },
  'code.setFileContent': {
    description: 'Set the content of a code file.',
    paramsSchema: toJson(toolSchemas['code.setFileContent']),
    resultSchema: okSchema,
    examples: [
      {
        params: { path: 'component.tsx', content: "export default function NewComponent() { return null; }" },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'File not found' }],
  },
  'code.rename': {
    description: 'Rename a code file.',
    paramsSchema: toJson(toolSchemas['code.rename']),
    resultSchema: {
      type: 'object',
      properties: {
        newPath: { type: 'string' },
      },
      required: ['newPath'],
      additionalProperties: false,
    },
    examples: [
      {
        params: { path: 'component.tsx', newName: 'new-component.tsx' },
        result: { newPath: 'new-component.tsx' },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'File not found' }, { code: 'BAD_REQUEST', message: 'Invalid file name' }],
  },
  'code.remove': {
    description: 'Remove a code file.',
    paramsSchema: toJson(toolSchemas['code.remove']),
    resultSchema: okSchema,
    examples: [
      {
        params: { path: 'component.tsx' },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'File not found' }],
  },
  'code.lint': {
    description: 'Run linting on a code file.',
    paramsSchema: toJson(toolSchemas['code.lint']),
    resultSchema: {
      type: 'object',
      properties: {
        issues: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              line: { type: 'number' },
              column: { type: 'number' },
              message: { type: 'string' },
              severity: { type: 'string', enum: ['error', 'warning', 'info'] },
            },
            required: ['line', 'message', 'severity'],
            additionalProperties: false,
          },
        },
      },
      required: ['issues'],
      additionalProperties: false,
    },
    examples: [
      {
        params: { path: 'component.tsx' },
        result: { issues: [{ line: 1, column: 10, message: 'Missing semicolon', severity: 'warning' }] },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'File not found' }],
  },
  'code.typecheck': {
    description: 'Run type checking on a code file.',
    paramsSchema: toJson(toolSchemas['code.typecheck']),
    resultSchema: {
      type: 'object',
      properties: {
        issues: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              line: { type: 'number' },
              column: { type: 'number' },
              message: { type: 'string' },
              severity: { type: 'string', enum: ['error', 'warning', 'info'] },
            },
            required: ['line', 'message', 'severity'],
            additionalProperties: false,
          },
        },
      },
      required: ['issues'],
      additionalProperties: false,
    },
    examples: [
      {
        params: { path: 'component.tsx' },
        result: { issues: [{ line: 1, column: 10, message: 'Type error: string expected', severity: 'error' }] },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'File not found' }],
  },
  'code.subscribeToCodeFiles': {
    description: 'Subscribe to changes in code files.',
    paramsSchema: toJson(toolSchemas['code.subscribeToCodeFiles']),
    resultSchema: okSchema,
    examples: [
      {
        params: { callback: 'handleFileChange' },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid callback' }],
  },
  'code.listFiles': {
    description: 'List all code files in the project.',
    paramsSchema: toJson(toolSchemas['code.listFiles']),
    resultSchema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              path: { type: 'string' },
              name: { type: 'string' },
              content: { type: 'string' },
            },
            required: ['id', 'path', 'name'],
            additionalProperties: false,
          },
        },
      },
      required: ['files'],
      additionalProperties: false,
    },
    examples: [
      {
        params: {},
        result: { files: [{ id: 'f1', path: 'component.tsx', name: 'component.tsx', content: 'export default function...' }] },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'Failed to list files' }],
  },
  'code.setAttributes': {
    description: 'Set attributes for a code file.',
    paramsSchema: toJson(toolSchemas['code.setAttributes']),
    resultSchema: okSchema,
    examples: [
      {
        params: { path: 'component.tsx', attributes: { readonly: true, hidden: false } },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'File not found' }, { code: 'BAD_REQUEST', message: 'Invalid attributes' }],
  },
  'qa.listIssues': {
    description: 'Analyze the canvas and list QA issues.',
    paramsSchema: toJson(toolSchemas['qa.listIssues']),
    resultSchema: qaIssuesSchema,
    examples: [
      {
        params: {},
        result: { issues: [{ code: 'MISSING_ALT', message: 'Image node is missing alt text', severity: 'critical' }] },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'QA service unavailable' }],
  },
  'qa.scoreDesign': {
    description: 'Generate a design quality score.',
    paramsSchema: toJson(toolSchemas['qa.scoreDesign']),
    resultSchema: qaScoreSchema,
    examples: [
      {
        params: {},
        result: { score: 90, breakdown: { a11y: 80, layout: 90, type: 90, imagery: 80, responsive: 100, seo: 100 } },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'QA service unavailable' }],
  },
  // CMS tool definitions
  'cms.getCollections': {
    description: 'Get all CMS collections in the project.',
    paramsSchema: toJson(toolSchemas['cms.getCollections']),
    resultSchema: { type: 'object', properties: { collections: { type: 'array', items: cmsCollectionSchema } }, required: ['collections'], additionalProperties: false },
    examples: [
      {
        params: {},
        result: { collections: [{ id: 'blog', name: 'Blog', slug: 'blog', description: 'Blog posts collection' }] },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'Failed to fetch collections' }],
  },
  'cms.getManagedCollections': {
    description: 'Get all managed CMS collections in the project.',
    paramsSchema: toJson(toolSchemas['cms.getManagedCollections']),
    resultSchema: { type: 'object', properties: { collections: { type: 'array', items: cmsCollectionSchema } }, required: ['collections'], additionalProperties: false },
    examples: [
      {
        params: {},
        result: { collections: [{ id: 'products', name: 'Products', slug: 'products', description: 'Product catalog' }] },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'Failed to fetch managed collections' }],
  },
  'cms.getActiveCollection': {
    description: 'Get the currently active CMS collection.',
    paramsSchema: toJson(toolSchemas['cms.getActiveCollection']),
    resultSchema: { type: 'object', properties: { collection: { anyOf: [cmsCollectionSchema, { type: 'null' }] } }, required: ['collection'], additionalProperties: false },
    examples: [
      {
        params: {},
        result: { collection: { id: 'blog', name: 'Blog', slug: 'blog', description: 'Blog posts collection' } },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'No active collection' }],
  },
  'cms.getActiveManagedCollection': {
    description: 'Get the currently active managed CMS collection.',
    paramsSchema: toJson(toolSchemas['cms.getActiveManagedCollection']),
    resultSchema: { type: 'object', properties: { collection: { anyOf: [cmsCollectionSchema, { type: 'null' }] } }, required: ['collection'], additionalProperties: false },
    examples: [
      {
        params: {},
        result: { collection: { id: 'products', name: 'Products', slug: 'products', description: 'Product catalog' } },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'No active managed collection' }],
  },
  'cms.getItems': {
    description: 'Get items from a CMS collection with optional pagination.',
    paramsSchema: toJson(toolSchemas['cms.getItems']),
    resultSchema: { type: 'object', properties: { items: { type: 'array', items: cmsItemSchema } }, required: ['items'], additionalProperties: false },
    examples: [
      {
        params: { collectionId: 'blog', limit: 10, offset: 0 },
        result: { items: [{ id: 'post1', collectionId: 'blog', data: { title: 'Hello World', content: 'First post' } }] },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Collection not found' }],
  },
  'cms.getItemIds': {
    description: 'Get all item IDs from a CMS collection.',
    paramsSchema: toJson(toolSchemas['cms.getItemIds']),
    resultSchema: { type: 'object', properties: { itemIds: { type: 'array', items: { type: 'string' } } }, required: ['itemIds'], additionalProperties: false },
    examples: [
      {
        params: { collectionId: 'blog' },
        result: { itemIds: ['post1', 'post2', 'post3'] },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Collection not found' }],
  },
  'cms.addItems': {
    description: 'Add new items to a CMS collection.',
    paramsSchema: toJson(toolSchemas['cms.addItems']),
    resultSchema: { type: 'object', properties: { success: { const: true }, items: { type: 'array', items: cmsItemSchema } }, required: ['success', 'items'], additionalProperties: false },
    examples: [
      {
        params: { collectionId: 'blog', items: [{ title: 'New Post', content: 'Content here' }] },
        result: { success: true, items: [{ id: 'post4', collectionId: 'blog', data: { title: 'New Post', content: 'Content here' } }] },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid item data' }, { code: 'NOT_FOUND', message: 'Collection not found' }],
  },
  'cms.removeItems': {
    description: 'Remove items from a CMS collection.',
    paramsSchema: toJson(toolSchemas['cms.removeItems']),
    resultSchema: cmsSuccessSchema,
    examples: [
      {
        params: { collectionId: 'blog', itemIds: ['post1', 'post2'] },
        result: { success: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Collection or items not found' }],
  },
  'cms.setItemOrder': {
    description: 'Set the order of items in a CMS collection.',
    paramsSchema: toJson(toolSchemas['cms.setItemOrder']),
    resultSchema: cmsSuccessSchema,
    examples: [
      {
        params: { collectionId: 'blog', itemIds: ['post3', 'post1', 'post2'] },
        result: { success: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Collection not found' }, { code: 'BAD_REQUEST', message: 'Invalid item order' }],
  },
  'cms.getFields': {
    description: 'Get field definitions for a CMS collection.',
    paramsSchema: toJson(toolSchemas['cms.getFields']),
    resultSchema: { type: 'object', properties: { fields: { type: 'array', items: cmsFieldSchema } }, required: ['fields'], additionalProperties: false },
    examples: [
      {
        params: { collectionId: 'blog' },
        result: { fields: [{ id: 'title', name: 'Title', type: 'text', required: true }] },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Collection not found' }],
  },
  'cms.addFields': {
    description: 'Add new fields to a CMS collection.',
    paramsSchema: toJson(toolSchemas['cms.addFields']),
    resultSchema: { type: 'object', properties: { success: { const: true }, fields: { type: 'array', items: cmsFieldSchema } }, required: ['success', 'fields'], additionalProperties: false },
    examples: [
      {
        params: { collectionId: 'blog', fields: [{ name: 'Author', type: 'text', required: false }] },
        result: { success: true, fields: [{ id: 'author', name: 'Author', type: 'text', required: false }] },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid field definition' }, { code: 'NOT_FOUND', message: 'Collection not found' }],
  },
  'cms.setFields': {
    description: 'Update field definitions for a CMS collection.',
    paramsSchema: toJson(toolSchemas['cms.setFields']),
    resultSchema: cmsSuccessSchema,
    examples: [
      {
        params: { collectionId: 'blog', fields: [{ id: 'title', name: 'Post Title', type: 'text', required: true }] },
        result: { success: true },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid field definition' }, { code: 'NOT_FOUND', message: 'Collection not found' }],
  },
  'cms.removeFields': {
    description: 'Remove fields from a CMS collection.',
    paramsSchema: toJson(toolSchemas['cms.removeFields']),
    resultSchema: cmsSuccessSchema,
    examples: [
      {
        params: { collectionId: 'blog', fieldIds: ['author', 'tags'] },
        result: { success: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Collection or fields not found' }],
  },
  'cms.setFieldOrder': {
    description: 'Set the order of fields in a CMS collection.',
    paramsSchema: toJson(toolSchemas['cms.setFieldOrder']),
    resultSchema: cmsSuccessSchema,
    examples: [
      {
        params: { collectionId: 'blog', fieldIds: ['title', 'content', 'author'] },
        result: { success: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Collection not found' }, { code: 'BAD_REQUEST', message: 'Invalid field order' }],
  },
  'cms.getRedirects': {
    description: 'Get all URL redirects configured in the CMS.',
    paramsSchema: toJson(toolSchemas['cms.getRedirects']),
    resultSchema: { type: 'object', properties: { redirects: { type: 'array', items: cmsRedirectSchema } }, required: ['redirects'], additionalProperties: false },
    examples: [
      {
        params: {},
        result: { redirects: [{ id: 'r1', from: '/old-page', to: '/new-page', statusCode: 301 }] },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'Failed to fetch redirects' }],
  },
  'cms.addRedirects': {
    description: 'Add new URL redirects to the CMS.',
    paramsSchema: toJson(toolSchemas['cms.addRedirects']),
    resultSchema: { type: 'object', properties: { success: { const: true }, redirects: { type: 'array', items: cmsRedirectSchema } }, required: ['success', 'redirects'], additionalProperties: false },
    examples: [
      {
        params: { redirects: [{ from: '/old-blog', to: '/blog', statusCode: 301 }] },
        result: { success: true, redirects: [{ id: 'r2', from: '/old-blog', to: '/blog', statusCode: 301 }] },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid redirect rule' }],
  },
  'cms.removeRedirects': {
    description: 'Remove URL redirects from the CMS.',
    paramsSchema: toJson(toolSchemas['cms.removeRedirects']),
    resultSchema: cmsSuccessSchema,
    examples: [
      {
        params: { redirectIds: ['r1', 'r2'] },
        result: { success: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Redirects not found' }],
  },
  'cms.setRedirectOrder': {
    description: 'Set the order of URL redirects in the CMS.',
    paramsSchema: toJson(toolSchemas['cms.setRedirectOrder']),
    resultSchema: cmsSuccessSchema,
    examples: [
      {
        params: { redirectIds: ['r2', 'r1', 'r3'] },
        result: { success: true },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid redirect order' }],
  },
  'cms.addCase': {
    description: 'Add a case value to a field in a CMS collection.',
    paramsSchema: toJson(toolSchemas['cms.addCase']),
    resultSchema: { type: 'object', properties: { success: { const: true }, case: {} }, required: ['success', 'case'], additionalProperties: false },
    examples: [
      {
        params: { collectionId: 'products', fieldId: 'category', value: 'Electronics' },
        result: { success: true, case: { id: 'c1', value: 'Electronics' } },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Collection or field not found' }],
  },
  'cms.setCaseOrder': {
    description: 'Set the order of case values for a field in a CMS collection.',
    paramsSchema: toJson(toolSchemas['cms.setCaseOrder']),
    resultSchema: cmsSuccessSchema,
    examples: [
      {
        params: { collectionId: 'products', fieldId: 'category', caseIds: ['c2', 'c1', 'c3'] },
        result: { success: true },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Collection or field not found' }, { code: 'BAD_REQUEST', message: 'Invalid case order' }],
  },
  'cms.getVersions': {
    description: 'Get version history for a CMS collection.',
    paramsSchema: toJson(toolSchemas['cms.getVersions']),
    resultSchema: { type: 'object', properties: { versions: { type: 'array', items: cmsVersionSchema } }, required: ['versions'], additionalProperties: false },
    examples: [
      {
        params: { collectionId: 'blog' },
        result: { versions: [{ id: 'v1', name: 'Version 1.0', createdAt: '2024-01-01T00:00:00Z', isPublished: true }] },
      },
    ],
    errors: [{ code: 'NOT_FOUND', message: 'Collection not found' }],
  },
  // Localization tool definitions
  'localization.getActiveLocale': {
    description: 'Get the currently active locale.',
    paramsSchema: toJson(toolSchemas['localization.getActiveLocale']),
    resultSchema: {
      type: 'object',
      properties: {
        locale: {
          anyOf: [
            {
              type: 'object',
              properties: {
                code: { type: 'string' },
                name: { type: 'string' },
              },
              required: ['code', 'name'],
              additionalProperties: false,
            },
            { type: 'null' },
          ],
        },
      },
      required: ['locale'],
      additionalProperties: false,
    },
    examples: [
      {
        params: {},
        result: { locale: { code: 'en-US', name: 'English (US)' } },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'Failed to get active locale' }],
  },
  'localization.getDefaultLocale': {
    description: 'Get the default locale for the project.',
    paramsSchema: toJson(toolSchemas['localization.getDefaultLocale']),
    resultSchema: {
      type: 'object',
      properties: {
        locale: {
          type: 'object',
          properties: {
            code: { type: 'string' },
            name: { type: 'string' },
          },
          required: ['code', 'name'],
          additionalProperties: false,
        },
      },
      required: ['locale'],
      additionalProperties: false,
    },
    examples: [
      {
        params: {},
        result: { locale: { code: 'en-US', name: 'English (US)' } },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'Failed to get default locale' }],
  },
  'localization.getLocales': {
    description: 'Get all available locales for the project.',
    paramsSchema: toJson(toolSchemas['localization.getLocales']),
    resultSchema: {
      type: 'object',
      properties: {
        locales: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              name: { type: 'string' },
            },
            required: ['code', 'name'],
            additionalProperties: false,
          },
        },
      },
      required: ['locales'],
      additionalProperties: false,
    },
    examples: [
      {
        params: {},
        result: { locales: [{ code: 'en-US', name: 'English (US)' }, { code: 'es-ES', name: 'Spanish (Spain)' }] },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'Failed to get locales' }],
  },
  'localization.getLocalizationGroups': {
    description: 'Get all localization groups for the project.',
    paramsSchema: toJson(toolSchemas['localization.getLocalizationGroups']),
    resultSchema: {
      type: 'object',
      properties: {
        groups: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              keys: { type: 'array', items: { type: 'string' } },
            },
            required: ['id', 'name', 'keys'],
            additionalProperties: false,
          },
        },
      },
      required: ['groups'],
      additionalProperties: false,
    },
    examples: [
      {
        params: {},
        result: { groups: [{ id: 'ui', name: 'UI Strings', keys: ['welcome', 'goodbye'] }] },
      },
    ],
    errors: [{ code: 'INTERNAL', message: 'Failed to get localization groups' }],
  },
  'localization.setLocalizationData': {
    description: 'Set localization data for a specific locale.',
    paramsSchema: toJson(toolSchemas['localization.setLocalizationData']),
    resultSchema: okSchema,
    examples: [
      {
        params: { locale: 'es-ES', data: { welcome: 'Bienvenido', goodbye: 'Adiós' } },
        result: { ok: true },
      },
    ],
    errors: [{ code: 'BAD_REQUEST', message: 'Invalid locale or data' }],
  },
};

export default toolManifest;
