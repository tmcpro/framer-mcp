import { zodToJsonSchema } from 'zod-to-json-schema';
import { toolManifest } from '@shared/tool-manifest';

export function getToolManifest() {
  const tools = Object.entries(toolManifest).map(([name, spec]) => ({
    name,
    summary: spec.description,
    description: spec.description,
    paramsSchema: zodToJsonSchema(spec.paramsSchema),
    resultSchema: zodToJsonSchema(spec.resultSchema),
    examples: spec.examples,
    errors: spec.errors,
  }));
  return { version: '2025.08.16', tools };
}

