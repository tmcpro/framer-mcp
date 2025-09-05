import { z } from 'zod';

// Base NodeAttributes schema (now required by default)
const NodeAttributesSchema = z.object({
  x: z
    .number()
    .describe('Horizontal position in pixels relative to parent (optional)')
    .optional(),
  y: z
    .number()
    .describe('Vertical position in pixels relative to parent (optional)')
    .optional(),
  width: z.number().describe('Width in pixels (optional)').optional(),
  height: z.number().describe('Height in pixels (optional)').optional(),
  rotation: z.number().describe('Rotation in degrees (optional)').optional(),
  opacity: z
    .number()
    .min(0)
    .max(1)
    .describe('Opacity from 0 to 1 (optional)')
    .optional(),
  name: z.string().describe('Layer name (optional)').optional(),
  fill: z.string().describe('Fill color as CSS value or hex (optional)').optional(),
  stroke: z.string().describe('Stroke color as CSS value or hex (optional)').optional(),
  strokeWidth: z.number().describe('Stroke width in pixels (optional)').optional(),
  cornerRadius: z
    .union([
      z.number().describe('Uniform corner radius in pixels (>=0)'),
      z
        .object({
          tl: z.number().describe('Top-left corner radius in pixels (>=0)'),
          tr: z.number().describe('Top-right corner radius in pixels (>=0)'),
          br: z.number().describe('Bottom-right corner radius in pixels (>=0)'),
          bl: z.number().describe('Bottom-left corner radius in pixels (>=0)'),
        })
        .describe('Per-corner radii in pixels'),
    ])
    .describe('Corner radius configuration in pixels (>=0, optional)')
    .optional(),
  clipContent: z
    .boolean()
    .describe('Whether to clip child content to bounds (optional)')
    .optional(),
  zIndex: z.number().describe('Stacking order index (optional)').optional(),
  layout: z
    .object({
      direction: z
        .enum(['row', 'column'])
        .describe('Flex direction: row for horizontal, column for vertical (optional)')
        .optional(),
      gap: z
        .number()
        .describe('Gap between children in pixels (>=0, optional)')
        .optional(),
      align: z
        .enum(['start', 'center', 'end', 'stretch'])
        .describe('Cross-axis alignment of children (optional)')
        .optional(),
    })
    .describe('Auto-layout options (optional)')
    .optional(),
}).strict(); // .optional() removed here

// Node schema used in result payloads
const NodeSchema = z.object({
  id: z.string(),
  type: z.enum(['frame', 'text', 'image', 'node']),
  parentId: z.string().nullable(),
  children: z.array(z.string()),
  attrs: NodeAttributesSchema,
  text: z.string().optional(),
}).strict();

const MenuItemSchema: z.ZodType<any> = z.lazy(() =>
  z
    .object({
      label: z.string(),
      action: z.string(),
      shortcut: z.string().optional(),
      disabled: z.boolean().optional(),
      checked: z.boolean().optional(),
      items: z.array(MenuItemSchema).optional(),
    })
    .strict()
);

// Tool schemas
const toolSchemas = {
  'nodes.createFrame': z.object({
    parentId: z.string().optional(),
    attrs: NodeAttributesSchema.optional(), // .optional() added here
  }).strict(),
  'nodes.addText': z.object({
    parentId: z.string().optional(),
    text: z.string(),
    attrs: NodeAttributesSchema.optional(), // .optional() added here
  }).strict(),
  'nodes.setText': z.object({
    nodeId: z.string(),
    text: z.string(),
  }).strict(),
  'nodes.addImageFromUrl': z.object({
    parentId: z.string().optional(),
    url: z.string().url(),
    attrs: NodeAttributesSchema.optional(), // .optional() added here
    fit: z.enum(['cover', 'contain', 'fill']).optional(),
  }).strict(),
  'nodes.addSvg': z.object({
    parentId: z.string().optional(),
    svg: z.string(),
    attrs: NodeAttributesSchema.optional(), // .optional() added here
  }).strict(),
  'nodes.setAttributes': z.object({
    nodeId: z.string(),
    attrs: NodeAttributesSchema, // No .required() needed, it's required by default
  }).strict(),
  'nodes.getNode': z.object({
    nodeId: z.string(),
  }).strict(),
  'nodes.remove': z.object({
    nodeId: z.string(),
  }).strict(),
  'nodes.duplicate': z.object({
    nodeId: z.string(),
    parentId: z.string().optional(),
  }).strict(),
  'selection.get': z.object({}).strict(),
  'selection.set': z.object({
    nodeIds: z.array(z.string()),
  }).strict(),
  'editor.zoomIntoView': z.object({
    nodeId: z.string(),
  }).strict(),
  'editor.notify': z.object({
    message: z.string(),
    durationMs: z.number().optional(),
  }).strict(),
  'ui.showUI': z.object({
    width: z.number().optional(),
    height: z.number().optional(),
    position: z
      .enum([
        'top-left',
        'top-right',
        'bottom-left',
        'bottom-right',
        'top left',
        'top right',
        'bottom left',
        'bottom right',
        'center',
        'top',
        'bottom',
        'left',
        'right',
      ])
      .optional(),
  }).strict(),
  'ui.hideUI': z.object({}).strict(),
  'ui.closePlugin': z.object({}).strict(),
  'ui.setMenu': z
    .object({
      items: z.array(MenuItemSchema),
    })
    .strict(),
  'ui.showContextMenu': z
    .object({
      items: z.array(MenuItemSchema),
    })
    .strict(),
  'ui.getCurrentUser': z.object({}).strict(),
  'ui.isAllowedTo': z.object({
    action: z.string().describe('The action to check permission for'),
  }).strict(),
  'ui.makeDraggable': z.object({
    nodeId: z.string().describe('The node ID to make draggable'),
  }).strict(),
  'ui.onDragComplete': z.object({
    callback: z.string().describe('Callback function name to execute on drag complete'),
  }).strict(),
  'ui.setAsActive': z.object({
    nodeId: z.string().describe('The node ID to set as active'),
  }).strict(),
  'ui.subscribeToIsAllowedTo': z.object({
    action: z.string().describe('The action to subscribe to permission changes for'),
    callback: z.string().describe('Callback function name to execute on permission changes'),
  }).strict(),
  'ui.useIsAllowedTo': z.object({
    action: z.string().describe('The action to check permission for'),
  }).strict(),
  'components.insertByUrl': z.object({
    insertUrl: z.string().url(),
    parentId: z.string().optional(),
    attrs: NodeAttributesSchema.optional(), // .optional() added here
    props: z.record(z.any()).optional(),
  }).strict(),
  'components.insertByName': z.object({
    name: z.string(),
    parentId: z.string().optional(),
    attrs: NodeAttributesSchema.optional(), // .optional() added here
    props: z.record(z.any()).optional(),
  }).strict(),
  'components.list': z.object({}).strict(),
  'project.getInfo': z.object({}).strict(),
  'code.createFile': z.object({
    path: z.string(),
    template: z.enum(['component', 'override', 'empty']).optional(),
  }).strict(),
  'code.readFile': z.object({
    fileId: z.string().optional(),
    path: z.string().optional(),
  }).strict().refine(data => data.fileId || data.path, {
    message: "Either fileId or path must be provided",
  }),
  'code.updateFile': z.object({
    fileId: z.string().optional(),
    path: z.string().optional(),
    code: z.string(),
  }).strict().refine(data => data.fileId || data.path, {
    message: "Either fileId or path must be provided",
  }),
  'code.getFileVersions': z.object({
    fileId: z.string().optional(),
    path: z.string().optional(),
  }).strict().refine(data => data.fileId || data.path, {
    message: "Either fileId or path must be provided",
  }),
  'code.lintFile': z.object({
    fileId: z.string().optional(),
    path: z.string().optional(),
  }).strict().refine(data => data.fileId || data.path, {
    message: "Either fileId or path must be provided",
  }),
  'code.typecheckFile': z.object({
    fileId: z.string().optional(),
    path: z.string().optional(),
  }).strict().refine(data => data.fileId || data.path, {
    message: "Either fileId or path must be provided",
  }),
  'code.getContent': z.object({
    fileId: z.string().optional(),
    path: z.string().optional(),
  }).strict().refine(data => data.fileId || data.path, {
    message: "Either fileId or path must be provided",
  }),
  'code.setFileContent': z.object({
    fileId: z.string().optional(),
    path: z.string().optional(),
    content: z.string().describe('The new file content'),
  }).strict().refine(data => data.fileId || data.path, {
    message: "Either fileId or path must be provided",
  }),
  'code.rename': z.object({
    fileId: z.string().optional(),
    path: z.string().optional(),
    newName: z.string().describe('The new file name'),
  }).strict().refine(data => data.fileId || data.path, {
    message: "Either fileId or path must be provided",
  }),
  'code.remove': z.object({
    fileId: z.string().optional(),
    path: z.string().optional(),
  }).strict().refine(data => data.fileId || data.path, {
    message: "Either fileId or path must be provided",
  }),
  'code.lint': z.object({
    fileId: z.string().optional(),
    path: z.string().optional(),
  }).strict().refine(data => data.fileId || data.path, {
    message: "Either fileId or path must be provided",
  }),
  'code.typecheck': z.object({
    fileId: z.string().optional(),
    path: z.string().optional(),
  }).strict().refine(data => data.fileId || data.path, {
    message: "Either fileId or path must be provided",
  }),
  'code.subscribeToCodeFiles': z.object({
    callback: z.string().describe('Callback function name to execute on file changes'),
  }).strict(),
  'code.listFiles': z.object({}).strict(),
  'code.setAttributes': z.object({
    fileId: z.string().optional(),
    path: z.string().optional(),
    attributes: z.record(z.any()).describe('File attributes to set'),
  }).strict().refine(data => data.fileId || data.path, {
    message: "Either fileId or path must be provided",
  }),
  // Optional QA hooks
  'qa.listIssues': z.object({}).strict(),
  'qa.scoreDesign': z.object({}).strict(),
  // CMS API schemas
  'cms.getCollections': z.object({}).strict(),
  'cms.getManagedCollections': z.object({}).strict(),
  'cms.getActiveCollection': z.object({}).strict(),
  'cms.getActiveManagedCollection': z.object({}).strict(),
  'cms.getItems': z.object({
    collectionId: z.string().describe('ID of the collection to get items from'),
    limit: z.number().min(1).optional().describe('Maximum number of items to return'),
    offset: z.number().min(0).optional().describe('Number of items to skip'),
  }).strict(),
  'cms.getItemIds': z.object({
    collectionId: z.string().describe('ID of the collection to get item IDs from'),
  }).strict(),
  'cms.addItems': z.object({
    collectionId: z.string().describe('ID of the collection to add items to'),
    items: z.array(z.record(z.any())).describe('Array of item objects to add'),
  }).strict(),
  'cms.removeItems': z.object({
    collectionId: z.string().describe('ID of the collection to remove items from'),
    itemIds: z.array(z.string()).describe('Array of item IDs to remove'),
  }).strict(),
  'cms.setItemOrder': z.object({
    collectionId: z.string().describe('ID of the collection to reorder items in'),
    itemIds: z.array(z.string()).describe('Array of item IDs in the desired order'),
  }).strict(),
  'cms.getFields': z.object({
    collectionId: z.string().describe('ID of the collection to get fields from'),
  }).strict(),
  'cms.addFields': z.object({
    collectionId: z.string().describe('ID of the collection to add fields to'),
    fields: z.array(z.record(z.any())).describe('Array of field definitions to add'),
  }).strict(),
  'cms.setFields': z.object({
    collectionId: z.string().describe('ID of the collection to update fields in'),
    fields: z.array(z.record(z.any())).describe('Array of field definitions to set'),
  }).strict(),
  'cms.removeFields': z.object({
    collectionId: z.string().describe('ID of the collection to remove fields from'),
    fieldIds: z.array(z.string()).describe('Array of field IDs to remove'),
  }).strict(),
  'cms.setFieldOrder': z.object({
    collectionId: z.string().describe('ID of the collection to reorder fields in'),
    fieldIds: z.array(z.string()).describe('Array of field IDs in the desired order'),
  }).strict(),
  'cms.getRedirects': z.object({}).strict(),
  'cms.addRedirects': z.object({
    redirects: z.array(z.object({
      from: z.string().describe('Source path or pattern'),
      to: z.string().describe('Destination path'),
      statusCode: z.number().optional().describe('HTTP status code (default: 301)'),
    })).describe('Array of redirect rules to add'),
  }).strict(),
  'cms.removeRedirects': z.object({
    redirectIds: z.array(z.string()).describe('Array of redirect IDs to remove'),
  }).strict(),
  'cms.setRedirectOrder': z.object({
    redirectIds: z.array(z.string()).describe('Array of redirect IDs in the desired order'),
  }).strict(),
  'cms.addCase': z.object({
    collectionId: z.string().describe('ID of the collection containing the field'),
    fieldId: z.string().describe('ID of the field to add a case to'),
    value: z.any().describe('Case value to add'),
  }).strict(),
  'cms.setCaseOrder': z.object({
    collectionId: z.string().describe('ID of the collection containing the field'),
    fieldId: z.string().describe('ID of the field to reorder cases in'),
    caseIds: z.array(z.string()).describe('Array of case IDs in the desired order'),
  }).strict(),
  'cms.getVersions': z.object({
    collectionId: z.string().describe('ID of the collection to get versions for'),
  }).strict(),
  // Localization API schemas
  'localization.getActiveLocale': z.object({}).strict(),
  'localization.getDefaultLocale': z.object({}).strict(),
  'localization.getLocales': z.object({}).strict(),
  'localization.getLocalizationGroups': z.object({}).strict(),
  'localization.setLocalizationData': z.object({
    locale: z.string().describe('The locale to set data for'),
    data: z.record(z.any()).describe('The localization data to set'),
  }).strict(),
};

// QA result schemas
const qaIssueSchema = z
  .object({
    code: z.string().describe('Unique issue identifier'),
    nodeId: z
      .string()
      .describe('Node ID where issue was found')
      .optional(),
    message: z.string().describe('Human-readable description of the issue'),
    severity: z
      .enum(['info', 'warning', 'critical'])
      .describe('Criticality of the issue: info, warning, or critical'),
  })
  .strict()
  .describe('Details for a single QA issue');

const qaListIssuesResultSchema = z
  .object({
    issues: z.array(qaIssueSchema).describe('QA issues found'),
  })
  .strict()
  .describe('Result listing all QA issues');

const qaScoreBreakdownSchema = z
  .object({
    a11y: z
      .number()
      .min(0)
      .max(100)
      .describe('Accessibility score (0–100, higher is better)'),
    layout: z
      .number()
      .min(0)
      .max(100)
      .describe('Layout score (0–100, higher is better)'),
    type: z
      .number()
      .min(0)
      .max(100)
      .describe('Typography score (0–100, higher is better)'),
    imagery: z
      .number()
      .min(0)
      .max(100)
      .describe('Imagery score (0–100, higher is better)'),
    responsive: z
      .number()
      .min(0)
      .max(100)
      .describe('Responsive design score (0–100, higher is better)'),
    seo: z
      .number()
      .min(0)
      .max(100)
      .describe('SEO score (0–100, higher is better)'),
  })
  .strict()
  .describe('Breakdown of design QA scores by category');

const qaScoreDesignResultSchema = z
  .object({
    score: z
      .number()
      .min(0)
      .max(100)
      .describe('Overall design score (0–100, higher is better)'),
    breakdown: qaScoreBreakdownSchema.describe(
      'Scores for individual QA categories',
    ),
  })
  .strict()
  .describe('Aggregate design QA score and category breakdown');

const qaSchemas = {
  issue: qaIssueSchema,
  listIssues: qaListIssuesResultSchema,
  scoreDesign: qaScoreDesignResultSchema,
};

// CMS schemas
const cmsCollectionSchema = z.object({
  id: z.string().describe('Unique collection identifier'),
  name: z.string().describe('Collection name'),
  slug: z.string().describe('URL-friendly collection identifier'),
  description: z.string().optional().describe('Collection description'),
}).strict().describe('CMS collection metadata');

const cmsItemSchema = z.object({
  id: z.string().describe('Unique item identifier'),
  collectionId: z.string().describe('Parent collection ID'),
  data: z.record(z.any()).describe('Item field data'),
  createdAt: z.string().optional().describe('Creation timestamp'),
  updatedAt: z.string().optional().describe('Last update timestamp'),
}).strict().describe('CMS collection item');

const cmsFieldSchema = z.object({
  id: z.string().describe('Unique field identifier'),
  name: z.string().describe('Field display name'),
  type: z.string().describe('Field type (text, number, image, etc.)'),
  required: z.boolean().optional().describe('Whether field is required'),
  options: z.record(z.any()).optional().describe('Field-specific configuration'),
}).strict().describe('CMS field definition');

const cmsRedirectSchema = z.object({
  id: z.string().describe('Unique redirect identifier'),
  from: z.string().describe('Source path or pattern'),
  to: z.string().describe('Destination path'),
  statusCode: z.number().describe('HTTP status code'),
}).strict().describe('URL redirect rule');

const cmsVersionSchema = z.object({
  id: z.string().describe('Unique version identifier'),
  name: z.string().describe('Version name or label'),
  createdAt: z.string().describe('Creation timestamp'),
  isPublished: z.boolean().describe('Whether version is published'),
}).strict().describe('CMS collection version');

const cmsSuccessSchema = z.object({
  success: z.literal(true).describe('Operation completed successfully'),
}).strict().describe('CMS operation success response');

const cmsSchemas = {
  collection: cmsCollectionSchema,
  item: cmsItemSchema,
  field: cmsFieldSchema,
  redirect: cmsRedirectSchema,
  version: cmsVersionSchema,
  success: cmsSuccessSchema,
};

// Common result shapes
const okResultSchema = z.object({ ok: z.literal(true) }).strict();

const selectionGetResultSchema = z.object({
  nodeIds: z.array(z.string()),
}).strict();

const componentsListResultSchema = z.object({
  components: z.array(
    z
      .object({
        name: z.string(),
        insertUrl: z.string().url(),
      })
      .strict(),
  ),
}).strict();

const projectInfoResultSchema = z.object({
  project: z.object({ id: z.string(), name: z.string() }).strict(),
}).strict();

const codeCreateFileResultSchema = z.object({
  fileId: z.string(),
  path: z.string(),
}).strict();

const codeReadFileResultSchema = z.object({
  code: z.string(),
}).strict();

// Tool result schemas
const toolResultSchemas = {
  'nodes.createFrame': z.object({ node: NodeSchema }).strict(),
  'nodes.addText': z.object({ node: NodeSchema }).strict(),
  'nodes.setText': okResultSchema,
  'nodes.addImageFromUrl': z.object({ node: NodeSchema }).strict(),
  'nodes.addSvg': z.object({ node: NodeSchema }).strict(),
  'nodes.setAttributes': okResultSchema,
  'nodes.getNode': z.object({ node: NodeSchema.nullable() }).strict(),
  'nodes.remove': okResultSchema,
  'nodes.duplicate': z.object({ node: NodeSchema }).strict(),
  'selection.get': selectionGetResultSchema,
  'selection.set': okResultSchema,
  'editor.zoomIntoView': okResultSchema,
  'editor.notify': okResultSchema,
  'ui.showUI': okResultSchema,
  'ui.hideUI': okResultSchema,
  'ui.closePlugin': okResultSchema,
  'ui.setMenu': okResultSchema,
  'ui.showContextMenu': okResultSchema,
  'ui.getCurrentUser': z.object({
    user: z.object({
      id: z.string(),
      name: z.string(),
      email: z.string().optional(),
      avatar: z.string().optional(),
    }).nullable(),
  }).strict(),
  'ui.isAllowedTo': z.object({
    allowed: z.boolean(),
  }).strict(),
  'ui.makeDraggable': okResultSchema,
  'ui.onDragComplete': okResultSchema,
  'ui.setAsActive': okResultSchema,
  'ui.subscribeToIsAllowedTo': okResultSchema,
  'ui.useIsAllowedTo': z.object({
    allowed: z.boolean(),
  }).strict(),
  'components.insertByUrl': z.object({ node: NodeSchema }).strict(),
  'components.insertByName': z.object({ node: NodeSchema }).strict(),
  'components.list': componentsListResultSchema,
  'project.getInfo': projectInfoResultSchema,
  'code.createFile': codeCreateFileResultSchema,
  'code.readFile': codeReadFileResultSchema,
  'code.updateFile': okResultSchema,
  'code.getFileVersions': z.object({}).strict(),
  'code.lintFile': z.object({}).strict(),
  'code.typecheckFile': z.object({}).strict(),
  'code.getContent': z.object({
    content: z.string(),
  }).strict(),
  'code.setFileContent': okResultSchema,
  'code.rename': z.object({
    newPath: z.string(),
  }).strict(),
  'code.remove': okResultSchema,
  'code.lint': z.object({
    issues: z.array(z.object({
      line: z.number(),
      column: z.number().optional(),
      message: z.string(),
      severity: z.enum(['error', 'warning', 'info']),
    })),
  }).strict(),
  'code.typecheck': z.object({
    issues: z.array(z.object({
      line: z.number(),
      column: z.number().optional(),
      message: z.string(),
      severity: z.enum(['error', 'warning', 'info']),
    })),
  }).strict(),
  'code.subscribeToCodeFiles': okResultSchema,
  'code.listFiles': z.object({
    files: z.array(z.object({
      id: z.string(),
      path: z.string(),
      name: z.string(),
      content: z.string().optional(),
    })),
  }).strict(),
  'code.setAttributes': okResultSchema,
  'qa.listIssues': qaListIssuesResultSchema,
  'qa.scoreDesign': qaScoreDesignResultSchema,
  // CMS result schemas
  'cms.getCollections': z.object({ collections: z.array(cmsCollectionSchema) }).strict(),
  'cms.getManagedCollections': z.object({ collections: z.array(cmsCollectionSchema) }).strict(),
  'cms.getActiveCollection': z.object({ collection: cmsCollectionSchema.nullable() }).strict(),
  'cms.getActiveManagedCollection': z.object({ collection: cmsCollectionSchema.nullable() }).strict(),
  'cms.getItems': z.object({ items: z.array(cmsItemSchema) }).strict(),
  'cms.getItemIds': z.object({ itemIds: z.array(z.string()) }).strict(),
  'cms.addItems': z.object({ success: z.literal(true), items: z.array(cmsItemSchema) }).strict(),
  'cms.removeItems': cmsSuccessSchema,
  'cms.setItemOrder': cmsSuccessSchema,
  'cms.getFields': z.object({ fields: z.array(cmsFieldSchema) }).strict(),
  'cms.addFields': z.object({ success: z.literal(true), fields: z.array(cmsFieldSchema) }).strict(),
  'cms.setFields': cmsSuccessSchema,
  'cms.removeFields': cmsSuccessSchema,
  'cms.setFieldOrder': cmsSuccessSchema,
  'cms.getRedirects': z.object({ redirects: z.array(cmsRedirectSchema) }).strict(),
  'cms.addRedirects': z.object({ success: z.literal(true), redirects: z.array(cmsRedirectSchema) }).strict(),
  'cms.removeRedirects': cmsSuccessSchema,
  'cms.setRedirectOrder': cmsSuccessSchema,
  'cms.addCase': z.object({ success: z.literal(true), case: z.any() }).strict(),
  'cms.setCaseOrder': cmsSuccessSchema,
  'cms.getVersions': z.object({ versions: z.array(cmsVersionSchema) }).strict(),
  // Localization result schemas
  'localization.getActiveLocale': z.object({
    locale: z.object({
      code: z.string(),
      name: z.string(),
    }).nullable(),
  }).strict(),
  'localization.getDefaultLocale': z.object({
    locale: z.object({
      code: z.string(),
      name: z.string(),
    }),
  }).strict(),
  'localization.getLocales': z.object({
    locales: z.array(z.object({
      code: z.string(),
      name: z.string(),
    })),
  }).strict(),
  'localization.getLocalizationGroups': z.object({
    groups: z.array(z.object({
      id: z.string(),
      name: z.string(),
      keys: z.array(z.string()),
    })),
  }).strict(),
  'localization.setLocalizationData': okResultSchema,
};

// Standardized error codes/messages for tools
const defaultErrors = [
  { code: 'BAD_REQUEST', message: 'Invalid parameters' },
  { code: 'NOT_FOUND', message: 'Resource not found' },
  { code: 'INTERNAL', message: 'Internal error' },
];

const toolErrors: Record<string, { code: string; message: string }[]> =
  Object.keys(toolSchemas).reduce((acc, name) => {
    acc[name] = [...defaultErrors];
    return acc;
  }, {} as Record<string, { code: string; message: string }[]>);

export { toolSchemas, toolResultSchemas, qaSchemas, cmsSchemas, toolErrors };
