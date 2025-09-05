import { toolSchemas } from '@shared/schemas';
import { ToolName } from '@shared/tools';

describe('Tool Schemas', () => {
    it('should export all required tool schemas', () => {
        const expectedTools: ToolName[] = [
            'nodes.createFrame',
            'nodes.addText', 
            'nodes.setText',
            'nodes.addImageFromUrl',
            'nodes.addSvg',
            'nodes.setAttributes',
            'nodes.getNode',
            'nodes.remove',
            'nodes.duplicate',
            'selection.get',
            'selection.set', 
            'editor.zoomIntoView',
            'editor.notify',
            'ui.showUI',
            'ui.hideUI',
            'ui.closePlugin',
            'ui.setMenu',
            'ui.showContextMenu',
            'ui.getCurrentUser',
            'ui.isAllowedTo',
            'ui.makeDraggable',
            'ui.onDragComplete',
            'ui.setAsActive',
            'ui.subscribeToIsAllowedTo',
            'ui.useIsAllowedTo',
            'components.insertByUrl',
            'components.insertByName',
            'components.list',
            'project.getInfo',
            'code.createFile',
            'code.readFile',
            'code.updateFile',
            'code.getFileVersions',
            'code.lintFile',
            'code.typecheckFile',
            'code.getContent',
            'code.setFileContent',
            'code.rename',
            'code.remove',
            'code.lint',
            'code.typecheck',
            'code.subscribeToCodeFiles',
            'code.listFiles',
            'code.setAttributes',
            'qa.listIssues',
            'qa.scoreDesign',
            'cms.getCollections',
            'cms.getManagedCollections',
            'cms.getActiveCollection',
            'cms.getActiveManagedCollection',
            'cms.getItems',
            'cms.getItemIds',
            'cms.addItems',
            'cms.removeItems',
            'cms.setItemOrder',
            'cms.getFields',
            'cms.addFields',
            'cms.setFields',
            'cms.removeFields',
            'cms.setFieldOrder',
            'cms.getRedirects',
            'cms.addRedirects',
            'cms.removeRedirects',
            'cms.setRedirectOrder',
            'cms.addCase',
            'cms.setCaseOrder',
            'cms.getVersions',
            'localization.getActiveLocale',
            'localization.getDefaultLocale',
            'localization.getLocales',
            'localization.getLocalizationGroups',
            'localization.setLocalizationData'
        ];

        const actualTools = Object.keys(toolSchemas) as ToolName[];
        const missingTools = expectedTools.filter(tool => !actualTools.includes(tool));
        const extraTools = actualTools.filter(tool => !expectedTools.includes(tool as ToolName));
        
        expect(missingTools).toEqual([]);
        expect(extraTools).toEqual([]);
        expect(actualTools.length).toBe(expectedTools.length);
    });

    describe('nodes.createFrame', () => {
        const schema = toolSchemas['nodes.createFrame'];

        it('should accept valid parameters', () => {
            const validParams = {
                parentId: 'parent-123',
                attrs: { width: 100, height: 200, name: 'Test Frame' }
            };
            
            expect(() => schema.parse(validParams)).not.toThrow();
        });

        it('should accept minimal parameters', () => {
            const minimalParams = {};
            expect(() => schema.parse(minimalParams)).not.toThrow();
        });

        it('should reject invalid attribute types', () => {
            const invalidParams = {
                attrs: { width: 'invalid', height: 200 }
            };
            
            expect(() => schema.parse(invalidParams)).toThrow();
        });
    });

    describe('nodes.addText', () => {
        const schema = toolSchemas['nodes.addText'];

        it('should require text parameter', () => {
            const paramsWithoutText = { parentId: 'parent-123' };
            expect(() => schema.parse(paramsWithoutText)).toThrow();
        });

        it('should accept valid text parameters', () => {
            const validParams = {
                text: 'Hello World',
                parentId: 'parent-123',
                attrs: { x: 10, y: 20 }
            };
            
            expect(() => schema.parse(validParams)).not.toThrow();
        });

        it('should reject non-string text', () => {
            const invalidParams = { text: 123 };
            expect(() => schema.parse(invalidParams)).toThrow();
        });
    });

    describe('nodes.addImageFromUrl', () => {
        const schema = toolSchemas['nodes.addImageFromUrl'];

        it('should require valid URL', () => {
            const validParams = {
                url: 'https://example.com/image.jpg',
                fit: 'cover' as const
            };
            
            expect(() => schema.parse(validParams)).not.toThrow();
        });

        it('should reject invalid URL', () => {
            const invalidParams = { url: 'not-a-url' };
            expect(() => schema.parse(invalidParams)).toThrow();
        });

        it('should validate fit parameter', () => {
            const validFits = ['cover', 'contain', 'fill'];
            
            validFits.forEach(fit => {
                const params = { url: 'https://example.com/image.jpg', fit };
                expect(() => schema.parse(params)).not.toThrow();
            });

            const invalidFit = { url: 'https://example.com/image.jpg', fit: 'invalid' };
            expect(() => schema.parse(invalidFit)).toThrow();
        });
    });

    describe('code.readFile', () => {
        const schema = toolSchemas['code.readFile'];

        it('should accept fileId parameter', () => {
            const params = { fileId: 'file-123' };
            expect(() => schema.parse(params)).not.toThrow();
        });

        it('should accept path parameter', () => {
            const params = { path: '/src/component.tsx' };
            expect(() => schema.parse(params)).not.toThrow();
        });

        it('should accept both fileId and path', () => {
            const params = { fileId: 'file-123', path: '/src/component.tsx' };
            expect(() => schema.parse(params)).not.toThrow();
        });

        it('should reject when neither fileId nor path provided', () => {
            const params = {};
            expect(() => schema.parse(params)).toThrow();
        });
    });

    describe('NodeAttributes validation', () => {
        it('should validate opacity range', () => {
            const schema = toolSchemas['nodes.setAttributes'];
            
            const validOpacity = { nodeId: 'test-node', attrs: { opacity: 0.5 } };
            expect(() => schema.parse(validOpacity)).not.toThrow();

            const invalidOpacityLow = { nodeId: 'test-node', attrs: { opacity: -0.1 } };
            expect(() => schema.parse(invalidOpacityLow)).toThrow();

            const invalidOpacityHigh = { nodeId: 'test-node', attrs: { opacity: 1.1 } };
            expect(() => schema.parse(invalidOpacityHigh)).toThrow();
        });

        it('should validate corner radius types', () => {
            const schema = toolSchemas['nodes.setAttributes'];
            
            const numberCornerRadius = { nodeId: 'test-node', attrs: { cornerRadius: 10 } };
            expect(() => schema.parse(numberCornerRadius)).not.toThrow();

            const objectCornerRadius = { 
                nodeId: 'test-node',
                attrs: { 
                    cornerRadius: { tl: 5, tr: 10, br: 15, bl: 20 } 
                } 
            };
            expect(() => schema.parse(objectCornerRadius)).not.toThrow();

            const invalidCornerRadius = { nodeId: 'test-node', attrs: { cornerRadius: 'invalid' } };
            expect(() => schema.parse(invalidCornerRadius)).toThrow();
        });

        it('should validate layout direction enum', () => {
            const schema = toolSchemas['nodes.setAttributes'];
            
            const validDirections = ['row', 'column'];
            validDirections.forEach(direction => {
                const params = { nodeId: 'test-node', attrs: { layout: { direction } } };
                expect(() => schema.parse(params)).not.toThrow();
            });

            const invalidDirection = { nodeId: 'test-node', attrs: { layout: { direction: 'invalid' } } };
            expect(() => schema.parse(invalidDirection)).toThrow();
        });
    });
});