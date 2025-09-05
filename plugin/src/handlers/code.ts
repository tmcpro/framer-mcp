import * as framer from 'framer-plugin';
import type { ToolParams } from '../../../shared/types';

async function findFile(fileId?: string, path?: string): Promise<any> {
    if (fileId) {
        return await framer.getCodeFile(fileId);
    }
    if (path) {
        const files = await framer.getCodeFiles();
        const file = files.find(f => f.path === path);
        if (file) return file;
    }
    throw new Error(`Code file not found with id '${fileId}' or path '${path}'.`);
}

export async function createFile(params: ToolParams['code.createFile']) {
    let content = '';
    if (params.template === 'component') {
        content = `import React from "react";\n\nexport default function NewComponent() {\n  return <div>New Component</div>;\n}`;
    } else if (params.template === 'override') {
        content = `import type { ComponentType } from "react";\n\nexport default function(Component: ComponentType): ComponentType {\n  return (props) => <Component {...props} />;\n}`;
    }
    // template === 'empty' or undefined uses empty content
    
    const file = await framer.createCodeFile();
    
    // Set content if provided
    if (content) {
        await file.setFileContent(content);
    }
    
    // Rename to desired path if different from default
    if (params.path && params.path !== file.path) {
        await file.rename(params.path);
    }
    
    return { fileId: file.id, path: file.path };
}

export async function readFile(params: ToolParams['code.readFile']) {
    const file = await findFile(params.fileId, params.path);
    if (!file) throw new Error(`Could not find code file.`);
    return { code: file.content };
}

export async function updateFile(params: ToolParams['code.updateFile']) {
    const file = await findFile(params.fileId, params.path);
    if (!file) throw new Error(`Could not find code file.`);
    await file.setFileContent(params.code);
    return { ok: true };
}

export async function getFileVersions(params: ToolParams['code.getFileVersions']) {
    const file = await findFile(params.fileId, params.path);
    if (!file) throw new Error(`Could not find code file.`);
    const versions = await file.getVersions();
    const mapped = [];
    for (const v of versions) {
        mapped.push({
            id: v.id,
            name: v.name,
            createdAt: v.createdAt,
            createdBy: v.createdBy,
            content: await v.getContent(),
        });
    }
    return { versions: mapped };
}

export async function lintFile(params: ToolParams['code.lintFile']) {
    const file = await findFile(params.fileId, params.path);
    if (!file) throw new Error(`Could not find code file.`);
    return await file.lint();
}

export async function typecheckFile(params: ToolParams['code.typecheckFile']) {
    const file = await findFile(params.fileId, params.path);
    if (!file) throw new Error(`Could not find code file.`);
    return await file.typecheck();
}

export async function getContent(params: ToolParams['code.getContent']) {
    const file = await findFile(params.fileId, params.path);
    if (!file) throw new Error(`Could not find code file.`);
    return { content: file.content };
}

export async function setFileContent(params: ToolParams['code.setFileContent']) {
    const file = await findFile(params.fileId, params.path);
    if (!file) throw new Error(`Could not find code file.`);
    await file.setFileContent(params.content);
    return { ok: true };
}

export async function rename(params: ToolParams['code.rename']) {
    const file = await findFile(params.fileId, params.path);
    if (!file) throw new Error(`Could not find code file.`);
    await file.rename(params.newName);
    return { newPath: params.newName };
}

export async function remove(params: ToolParams['code.remove']) {
    const file = await findFile(params.fileId, params.path);
    if (!file) throw new Error(`Could not find code file.`);
    await file.remove();
    return { ok: true };
}

export async function lint(params: ToolParams['code.lint']) {
    const file = await findFile(params.fileId, params.path);
    if (!file) throw new Error(`Could not find code file.`);
    const result = await file.lint();
    // Transform the result to match our schema
    const issues = result.errors?.map((error: any) => ({
        line: error.line,
        column: error.column,
        message: error.message,
        severity: error.severity || 'error',
    })) || [];
    return { issues };
}

export async function typecheck(params: ToolParams['code.typecheck']) {
    const file = await findFile(params.fileId, params.path);
    if (!file) throw new Error(`Could not find code file.`);
    const result = await file.typecheck();
    // Transform the result to match our schema
    const issues = result.errors?.map((error: any) => ({
        line: error.line,
        column: error.column,
        message: error.message,
        severity: error.severity || 'error',
    })) || [];
    return { issues };
}

export async function subscribeToCodeFiles(params: ToolParams['code.subscribeToCodeFiles']) {
    // Note: In a real implementation, this would set up the subscription
    // For now, we'll just acknowledge the subscription setup
    await framer.subscribeToCodeFiles(() => {
        console.log(`Code files changed, callback: ${params.callback}`);
    });
    return { ok: true };
}

export async function listFiles() {
    const files = await framer.getCodeFiles();
    const mappedFiles = files.map((file: any) => ({
        id: file.id,
        path: file.path,
        name: file.name || file.path.split('/').pop() || 'Untitled',
        content: file.content,
    }));
    return { files: mappedFiles };
}

export async function setAttributes(params: ToolParams['code.setAttributes']) {
    const file = await findFile(params.fileId, params.path);
    if (!file) throw new Error(`Could not find code file.`);
    await file.setAttributes(params.attributes);
    return { ok: true };
}