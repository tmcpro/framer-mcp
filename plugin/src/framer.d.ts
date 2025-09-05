declare module 'framer-plugin' {
    // Updated types based on official Framer Plugin API reference
    export interface CanvasNode {
        id: string;
        type: string;
        name?: string;
        [key: string]: any;
        getRect(): Promise<Rect>;
        setParent(parent: CanvasNode | string): Promise<void>;
        getChildren(): Promise<CanvasNode[]>;
        getParent(): Promise<CanvasNode | null>;
    }

    export interface TextNode extends CanvasNode {
        setText(text: string): Promise<void>;
    }

    export interface ImageNode extends CanvasNode {
        setImageSizingMode(mode: 'cover' | 'contain' | 'fill'): Promise<void>;
    }

    export interface User {
        id: string; // 64-character hex string
        name: string;
        avatarUrl?: string;
        initials: string;
    }

    export interface CodeFile {
        id: string;
        name: string;
        path: string;
        content: string;
        exports?: CodeFileExport[];
        setFileContent(content: string): Promise<void>;
        rename(newPath: string): Promise<void>;
        remove(): Promise<void>;
        getVersions(): Promise<CodeFileVersion[]>;
        lint(): Promise<any>;
        typecheck(): Promise<any>;
    }

    export interface CodeFileExport {
        name: string;
        insertURL: string;
        isDefaultExport: boolean;
        type: 'component' | 'override';
    }

    export interface CodeFileVersion {
        id: string;
        name: string;
        createdAt: string;
        createdBy: User;
        getContent(): Promise<string>;
    }

    export interface Rect {
        x: number;
        y: number;
        width: number;
        height: number;
    }

    // Asset types
    export interface AssetIdentifier {
        id: string;
    }

    export interface BytesData {
        bytes: Uint8Array;
        mimeType: string;
    }

    export type AssetInput = string | File | BytesData;

    export interface NamedImageAssetInput {
        image: AssetInput;
        name?: string;
        altText?: string;
        resolution?: number;
    }

    export interface NamedFileAssetInput {
        file: AssetInput;
        name?: string;
    }

    export interface ImageAsset extends AssetIdentifier {
        url: string;
        name?: string;
        altText?: string;
        resolution?: number;
        [key: string]: any;
    }

    export interface FileAsset extends AssetIdentifier {
        url: string;
        name?: string;
        [key: string]: any;
    }

    export interface SVGData {
        svg: string;
        name?: string;
    }

    export interface MenuItem {
        label: string;
        action: string;
        shortcut?: string;
        disabled?: boolean;
        checked?: boolean;
        items?: MenuItem[];
    }

    // Plugin UI
    export function showUI(options: {
        width?: number;
        height?: number;
        position?:
            | 'top-left'
            | 'top-right'
            | 'bottom-left'
            | 'bottom-right'
            | 'top left'
            | 'top right'
            | 'bottom left'
            | 'bottom right'
            | 'center'
            | 'top'
            | 'bottom'
            | 'left'
            | 'right';
    }): void;
    export function hideUI(): void;
    export function closePlugin(): void;
    export function setMenu(items: MenuItem[]): void;
    export function showContextMenu(items: MenuItem[]): void;

    // User & Project
    export function getCurrentUser(): Promise<User>;
    export function getProjectInfo(): Promise<{ id: string; name: string }>;

    // Node creation
    export function createFrameNode(attributes?: object): Promise<CanvasNode>;
    export function addText(text: string): Promise<TextNode>;
    export function addImage(imageAsset: any): Promise<ImageNode>;
    export function addSvg(svgString: string): Promise<CanvasNode>;

    // Node manipulation
    export function getNode(nodeId: string): Promise<CanvasNode | null>;
    export function getParent(nodeId: string): Promise<CanvasNode | null>;
    export function getChildren(nodeId: string): Promise<CanvasNode[]>;
    export function getRect(nodeId: string): Promise<Rect>;
    export function setAttributes(nodeId: string, attributes: object): Promise<void>;
    export function setParent(nodeId: string, parentId: string): Promise<void>;
    export function removeNode(nodeId: string): Promise<void>;
    export function cloneNode(nodeId: string): Promise<CanvasNode>;
    export function getCanvasRoot(): Promise<CanvasNode>;
    export function getNodesWithType(type: string): Promise<CanvasNode[]>;
    export function getNodesWithAttribute(attribute: string): Promise<CanvasNode[]>;
    export function getNodesWithAttributeSet(attribute: string): Promise<CanvasNode[]>;

    // Text operations
    export function getText(): Promise<string>;
    export function setText(text: string): Promise<void>;

    // Assets
    export function uploadImage(file: Blob): Promise<any>;
    export function uploadFile(file: File): Promise<any>;

    // Selection
    export function getSelection(): Promise<CanvasNode[]>;
    export function setSelection(nodeIds: string[]): Promise<void>;

    // Editor
    export function zoomIntoView(nodeId: string | string[]): Promise<void>;
    export function notify(message: string, options?: NotifyOptions): Promise<void>;
    
    export interface NotifyOptions {
        timeout?: number;
    }

    // Components
    export interface ComponentRegistryItem {
        name: string;
        insertUrl: string;
    }

    export function getComponentRegistry(): Promise<ComponentRegistryItem[]>;
    export function addComponentInstance(config: { url: string; attributes?: object }): Promise<CanvasNode>;
    export function setComponentProps(nodeId: string, props: Record<string, any>): Promise<void>;

    // Code files
    export function createCodeFile(): Promise<CodeFile>;
    export function getCodeFile(id: string): Promise<CodeFile>;
    export function getCodeFiles(): Promise<CodeFile[]>;

    // Node type checking (trait functions)
    export function isTextNode(node: CanvasNode): node is TextNode;
    export function isFrameNode(node: CanvasNode): boolean;
    export function isComponentInstance(node: CanvasNode): boolean;
    export function isSVGNode(node: CanvasNode): boolean;
    export function supportsBackgroundImage(node: CanvasNode): boolean;
    export function supportsBorderRadius(node: CanvasNode): boolean;
    export function supportsChildren(node: CanvasNode): boolean;
    export function supportsRotation(node: CanvasNode): boolean;

    // Subscription functions (mentioned in API but not used in current implementation)
    export function subscribeToSelection(callback: (selection: CanvasNode[]) => void): () => void;
    export function subscribeToCanvasRoot(callback: (root: CanvasNode) => void): () => void;
    export function subscribeToCodeFiles(callback: (files: CodeFile[]) => void): () => void;
    export function subscribeToText(callback: (text: string) => void): () => void;

    // Additional APIs mentioned in documentation (for future use)
    // CMS APIs
    export function getCollections(): Promise<any[]>;
    export function getManagedCollections(): Promise<any[]>;
    export function getActiveCollection(): Promise<any>;
    
    // Custom Code API
    export function setCustomCode(options: { html: string | null; location: 'headStart' | 'headEnd' | 'bodyStart' | 'bodyEnd' }): Promise<void>;
    export function getCustomCode(): Promise<any>;
    
    // Plugin Data Storage
    export function getPluginData(key: string): Promise<string | null>;
    export function setPluginData(key: string, value: string | null): Promise<void>;
    export function getPluginDataKeys(): Promise<string[]>;
    
    // Permissions
    export function isAllowedTo(methods: string[]): Promise<boolean>;
    
    // Mode information
    export type Mode = 'canvas' | 'preview' | 'handoff' | 'cms';
    export const mode: Mode;
}