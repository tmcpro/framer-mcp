import { InvokeMsg, ResultMsg, SuccessResultMsg, ErrorResultMsg } from '../../../shared/protocol';
import { toolSchemas } from '../../../shared/schemas';
import type { ToolParams } from '../../../shared/types';
import { z } from 'zod';
import * as nodeHandlers from './nodes';
import * as componentHandlers from './components';
import * as selectionHandlers from './selection';
import * as editorHandlers from './editor';
import * as codeHandlers from './code';
import * as qaHandlers from './qa';
import * as projectHandlers from './project';
import * as uiHandlers from './ui';
import * as cmsHandlers from './cms';
import * as localizationHandlers from './localization';

type Tool = keyof typeof toolSchemas;
type HandlerMap = { [K in Tool]: (params: ToolParams[K]) => Promise<any> };

const handlers: HandlerMap = {
    'nodes.createFrame': nodeHandlers.createFrame,
    'nodes.addText': nodeHandlers.addText,
    'nodes.setText': nodeHandlers.setText,
    'nodes.addImageFromUrl': nodeHandlers.addImageFromUrl,
    'nodes.addSvg': nodeHandlers.addSvg,
    'nodes.setAttributes': nodeHandlers.setAttributes,
    'nodes.getNode': nodeHandlers.getNode,
    'nodes.remove': nodeHandlers.remove,
    'nodes.duplicate': nodeHandlers.duplicate,
    'selection.get': selectionHandlers.get,
    'selection.set': selectionHandlers.set,
    'editor.zoomIntoView': editorHandlers.zoomIntoView,
    'editor.notify': editorHandlers.notify,
    'ui.showUI': uiHandlers.showUI,
    'ui.hideUI': uiHandlers.hideUI,
    'ui.closePlugin': uiHandlers.closePlugin,
    'ui.setMenu': uiHandlers.setMenu,
    'ui.showContextMenu': uiHandlers.showContextMenu,
    'ui.getCurrentUser': uiHandlers.getCurrentUser,
    'ui.isAllowedTo': uiHandlers.isAllowedTo,
    'ui.makeDraggable': uiHandlers.makeDraggable,
    'ui.onDragComplete': uiHandlers.onDragComplete,
    'ui.setAsActive': uiHandlers.setAsActive,
    'ui.subscribeToIsAllowedTo': uiHandlers.subscribeToIsAllowedTo,
    'ui.useIsAllowedTo': uiHandlers.useIsAllowedTo,
    'components.insertByUrl': componentHandlers.insertByUrl,
    'components.insertByName': componentHandlers.insertByName,
    'components.list': componentHandlers.list,
    'project.getInfo': projectHandlers.getInfo,
    'code.createFile': codeHandlers.createFile,
    'code.readFile': codeHandlers.readFile,
    'code.updateFile': codeHandlers.updateFile,
    'code.getFileVersions': codeHandlers.getFileVersions,
    'code.lintFile': codeHandlers.lintFile,
    'code.typecheckFile': codeHandlers.typecheckFile,
    'code.getContent': codeHandlers.getContent,
    'code.setFileContent': codeHandlers.setFileContent,
    'code.rename': codeHandlers.rename,
    'code.remove': codeHandlers.remove,
    'code.lint': codeHandlers.lint,
    'code.typecheck': codeHandlers.typecheck,
    'code.subscribeToCodeFiles': codeHandlers.subscribeToCodeFiles,
    'code.listFiles': codeHandlers.listFiles,
    'code.setAttributes': codeHandlers.setAttributes,
    'qa.listIssues': qaHandlers.listIssues,
    'qa.scoreDesign': qaHandlers.scoreDesign,
    // CMS handlers
    'cms.getCollections': cmsHandlers.getCollections,
    'cms.getManagedCollections': cmsHandlers.getManagedCollections,
    'cms.getActiveCollection': cmsHandlers.getActiveCollection,
    'cms.getActiveManagedCollection': cmsHandlers.getActiveManagedCollection,
    'cms.getItems': cmsHandlers.getItems,
    'cms.getItemIds': cmsHandlers.getItemIds,
    'cms.addItems': cmsHandlers.addItems,
    'cms.removeItems': cmsHandlers.removeItems,
    'cms.setItemOrder': cmsHandlers.setItemOrder,
    'cms.getFields': cmsHandlers.getFields,
    'cms.addFields': cmsHandlers.addFields,
    'cms.setFields': cmsHandlers.setFields,
    'cms.removeFields': cmsHandlers.removeFields,
    'cms.setFieldOrder': cmsHandlers.setFieldOrder,
    'cms.getRedirects': cmsHandlers.getRedirects,
    'cms.addRedirects': cmsHandlers.addRedirects,
    'cms.removeRedirects': cmsHandlers.removeRedirects,
    'cms.setRedirectOrder': cmsHandlers.setRedirectOrder,
    'cms.addCase': cmsHandlers.addCase,
    'cms.setCaseOrder': cmsHandlers.setCaseOrder,
    'cms.getVersions': cmsHandlers.getVersions,
    // Localization handlers
    'localization.getActiveLocale': localizationHandlers.getActiveLocale,
    'localization.getDefaultLocale': localizationHandlers.getDefaultLocale,
    'localization.getLocales': localizationHandlers.getLocales,
    'localization.getLocalizationGroups': localizationHandlers.getLocalizationGroups,
    'localization.setLocalizationData': localizationHandlers.setLocalizationData,
};

export async function dispatch(message: InvokeMsg): Promise<Omit<SuccessResultMsg, 'id'> | Omit<ErrorResultMsg, 'id'>> {
    const { tool, params } = message;

    const handler = handlers[tool as Tool];
    if (!handler) {
        return { ok: false, error: { code: 'NOT_IMPLEMENTED', message: `Tool '${tool}' not implemented.` } };
    }

    // Validate parameters only if a schema exists for the tool
    const schema = toolSchemas[tool as Tool];
    if (schema) {
        const validation = schema.safeParse(params);
        if (!validation.success) {
            return {
                ok: false,
                error: { code: 'BAD_REQUEST', message: 'Invalid parameters.', details: validation.error.format() },
            };
        }
        try {
            const startTime = Date.now();
            const result = await handler(validation.data as any);
            const duration_ms = Date.now() - startTime;
            return { ok: true, result, meta: { duration_ms } };
        } catch (e) {
            console.error(`Error executing tool ${tool}:`, e);
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
            return { ok: false, error: { code: 'INTERNAL', message: errorMessage } };
        }
    }
    // Handler exists without schema; call with raw params
    try {
        const startTime = Date.now();
        const result = await handler(params as any);
        const duration_ms = Date.now() - startTime;
        return { ok: true, result, meta: { duration_ms } };
    } catch (e) {
        console.error(`Error executing tool ${tool}:`, e);
        const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
        return { ok: false, error: { code: 'INTERNAL', message: errorMessage } };
    }
}