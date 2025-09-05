import * as framer from 'framer-plugin';
import type { ToolParams } from '../../../shared/types';

// Collection management
export async function getCollections(params: ToolParams['cms.getCollections']) {
    const collections = await framer.getCollections();
    return { collections };
}

export async function getManagedCollections(params: ToolParams['cms.getManagedCollections']) {
    const collections = await framer.getManagedCollections();
    return { collections };
}

export async function getActiveCollection(params: ToolParams['cms.getActiveCollection']) {
    const collection = await framer.getActiveCollection();
    return { collection };
}

export async function getActiveManagedCollection(params: ToolParams['cms.getActiveManagedCollection']) {
    // Note: This API may not exist in current Framer SDK - using getActiveCollection as fallback
    try {
        const collection = await (framer as any).getActiveManagedCollection();
        return { collection };
    } catch (error) {
        // Fallback to regular active collection if managed version doesn't exist
        const collection = await framer.getActiveCollection();
        return { collection };
    }
}

// Item management
export async function getItems(params: ToolParams['cms.getItems']) {
    const { collectionId, limit, offset } = params;
    try {
        const items = await (framer as any).getItems({ collectionId, limit, offset });
        return { items };
    } catch (error) {
        throw new Error(`Failed to get items from collection ${collectionId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export async function getItemIds(params: ToolParams['cms.getItemIds']) {
    const { collectionId } = params;
    try {
        const itemIds = await (framer as any).getItemIds({ collectionId });
        return { itemIds };
    } catch (error) {
        throw new Error(`Failed to get item IDs from collection ${collectionId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export async function addItems(params: ToolParams['cms.addItems']) {
    const { collectionId, items } = params;
    try {
        const result = await (framer as any).addItems({ collectionId, items });
        return { success: true, items: result };
    } catch (error) {
        throw new Error(`Failed to add items to collection ${collectionId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export async function removeItems(params: ToolParams['cms.removeItems']) {
    const { collectionId, itemIds } = params;
    try {
        await (framer as any).removeItems({ collectionId, itemIds });
        return { success: true };
    } catch (error) {
        throw new Error(`Failed to remove items from collection ${collectionId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export async function setItemOrder(params: ToolParams['cms.setItemOrder']) {
    const { collectionId, itemIds } = params;
    try {
        await (framer as any).setItemOrder({ collectionId, itemIds });
        return { success: true };
    } catch (error) {
        throw new Error(`Failed to set item order in collection ${collectionId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

// Field management
export async function getFields(params: ToolParams['cms.getFields']) {
    const { collectionId } = params;
    try {
        const fields = await (framer as any).getFields({ collectionId });
        return { fields };
    } catch (error) {
        throw new Error(`Failed to get fields from collection ${collectionId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export async function addFields(params: ToolParams['cms.addFields']) {
    const { collectionId, fields } = params;
    try {
        const result = await (framer as any).addFields({ collectionId, fields });
        return { success: true, fields: result };
    } catch (error) {
        throw new Error(`Failed to add fields to collection ${collectionId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export async function setFields(params: ToolParams['cms.setFields']) {
    const { collectionId, fields } = params;
    try {
        await (framer as any).setFields({ collectionId, fields });
        return { success: true };
    } catch (error) {
        throw new Error(`Failed to set fields in collection ${collectionId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export async function removeFields(params: ToolParams['cms.removeFields']) {
    const { collectionId, fieldIds } = params;
    try {
        await (framer as any).removeFields({ collectionId, fieldIds });
        return { success: true };
    } catch (error) {
        throw new Error(`Failed to remove fields from collection ${collectionId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export async function setFieldOrder(params: ToolParams['cms.setFieldOrder']) {
    const { collectionId, fieldIds } = params;
    try {
        await (framer as any).setFieldOrder({ collectionId, fieldIds });
        return { success: true };
    } catch (error) {
        throw new Error(`Failed to set field order in collection ${collectionId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

// Redirect management
export async function getRedirects(params: ToolParams['cms.getRedirects']) {
    try {
        const redirects = await (framer as any).getRedirects();
        return { redirects };
    } catch (error) {
        throw new Error(`Failed to get redirects: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export async function addRedirects(params: ToolParams['cms.addRedirects']) {
    const { redirects } = params;
    try {
        const result = await (framer as any).addRedirects({ redirects });
        return { success: true, redirects: result };
    } catch (error) {
        throw new Error(`Failed to add redirects: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export async function removeRedirects(params: ToolParams['cms.removeRedirects']) {
    const { redirectIds } = params;
    try {
        await (framer as any).removeRedirects({ redirectIds });
        return { success: true };
    } catch (error) {
        throw new Error(`Failed to remove redirects: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export async function setRedirectOrder(params: ToolParams['cms.setRedirectOrder']) {
    const { redirectIds } = params;
    try {
        await (framer as any).setRedirectOrder({ redirectIds });
        return { success: true };
    } catch (error) {
        throw new Error(`Failed to set redirect order: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

// Case management (for case-sensitive field values)
export async function addCase(params: ToolParams['cms.addCase']) {
    const { collectionId, fieldId, value } = params;
    try {
        const result = await (framer as any).addCase({ collectionId, fieldId, value });
        return { success: true, case: result };
    } catch (error) {
        throw new Error(`Failed to add case to field ${fieldId} in collection ${collectionId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export async function setCaseOrder(params: ToolParams['cms.setCaseOrder']) {
    const { collectionId, fieldId, caseIds } = params;
    try {
        await (framer as any).setCaseOrder({ collectionId, fieldId, caseIds });
        return { success: true };
    } catch (error) {
        throw new Error(`Failed to set case order for field ${fieldId} in collection ${collectionId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

// Version management
export async function getVersions(params: ToolParams['cms.getVersions']) {
    const { collectionId } = params;
    try {
        const versions = await (framer as any).getVersions({ collectionId });
        return { versions };
    } catch (error) {
        throw new Error(`Failed to get versions for collection ${collectionId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}