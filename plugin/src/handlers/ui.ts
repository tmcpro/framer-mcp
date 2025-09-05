import * as framer from 'framer-plugin';

export async function closePlugin() {
  await framer.closePlugin();
  return { ok: true } as const;
}

export async function hideUI() {
  await framer.hideUI();
  return { ok: true } as const;
}

export async function setMenu(params: { items: any[] }) {
  await framer.setMenu(params.items);
  return { ok: true } as const;
}

export async function showContextMenu(params: { items: any[] }) {
  await framer.showContextMenu(params.items);
  return { ok: true } as const;
}

export async function showUI(params: { width?: number; height?: number; position?:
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
  | 'right'; }) {
  await framer.showUI(params);
  return { ok: true } as const;
}

export async function getCurrentUser() {
  const user = await framer.getCurrentUser();
  return { user };
}

export async function isAllowedTo(params: { action: string }) {
  const allowed = await framer.isAllowedTo(params.action);
  return { allowed };
}

export async function makeDraggable(params: { nodeId: string }) {
  await framer.makeDraggable(params.nodeId);
  return { ok: true } as const;
}

export async function onDragComplete(params: { callback: string }) {
  // Note: In a real implementation, this would set up the callback
  // For now, we'll just acknowledge the setup
  await framer.onDragComplete(() => {
    // Callback would be invoked here
    console.log(`Drag complete callback: ${params.callback}`);
  });
  return { ok: true } as const;
}

export async function setAsActive(params: { nodeId: string }) {
  await framer.setAsActive(params.nodeId);
  return { ok: true } as const;
}

export async function subscribeToIsAllowedTo(params: { action: string; callback: string }) {
  // Note: In a real implementation, this would set up the subscription
  // For now, we'll just acknowledge the subscription setup
  await framer.subscribeToIsAllowedTo(params.action, (allowed: boolean) => {
    console.log(`Permission change for ${params.action}: ${allowed}, callback: ${params.callback}`);
  });
  return { ok: true } as const;
}

export async function useIsAllowedTo(params: { action: string }) {
  const allowed = await framer.useIsAllowedTo(params.action);
  return { allowed };
}

export const handlers = {
  'ui.closePlugin': closePlugin,
  'ui.hideUI': hideUI,
  'ui.setMenu': setMenu,
  'ui.showContextMenu': showContextMenu,
  'ui.showUI': showUI,
  'ui.getCurrentUser': getCurrentUser,
  'ui.isAllowedTo': isAllowedTo,
  'ui.makeDraggable': makeDraggable,
  'ui.onDragComplete': onDragComplete,
  'ui.setAsActive': setAsActive,
  'ui.subscribeToIsAllowedTo': subscribeToIsAllowedTo,
  'ui.useIsAllowedTo': useIsAllowedTo,
};

export default handlers;
