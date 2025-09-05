import { framer } from 'framer-plugin';
import { WsClient } from '../connection/ws';
import { nanoid } from 'nanoid';

export async function initFramerPlugin(setMcpUrl: (url: string) => void, setStatus: (status: 'connecting' | 'online' | 'offline') => void) {
    const serverBaseUrl = import.meta.env.VITE_SERVER_BASE_URL || 'http://localhost:3000';

    // 1. Try to initialize a hashed user ID; fall back to a default logical user
    let userId = 'default';
    try {
        const user = await framer.getCurrentUser();
        const rawUserId = user.id;
        const response = await fetch(`${serverBaseUrl}/v1/session/init`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rawUserId }),
        });
        const data = await response.json();
        if (data?.ok && data?.result?.userId) {
            userId = data.result.userId;
        } else {
            console.warn('Framer MCP: session/init not available; using default userId');
        }
    } catch (err) {
        console.warn('Framer MCP: session/init failed; using default userId', err);
    }

    // 2. Generate secret (legacy mode) or dummy (cloud/local non-legacy)
    const secret = nanoid(32);

    // 3. Construct URLs
    const wsUrl = `${serverBaseUrl.replace('http', 'ws')}/v1/connect/plugin?user_id=${encodeURIComponent(userId)}&secret=${secret}`;
    setMcpUrl(wsUrl); // Set the MCP URL to the WebSocket URL

    // 5. Connect WebSocket
    const wsClient = new WsClient(serverBaseUrl, userId, secret); // No handler needed in constructor
    wsClient.onStatusChange = (status) => {
        setStatus(status);
    };
    wsClient.connect();

    // 6. Handle messages from the UI
    (window as any).parentPort = async (action: string, data?: any) => {
        if (action === 'collapse') {
            // Collapse is handled locally by the plugin UI; no server call required.
            // No-op here to avoid JSON-RPC errors in environments that don't expose ui/hide.
            return;
        }
    };

    // Example of how to invoke a tool using JSON-RPC
    // try {
    //     const result = await wsClient.sendJsonRpcRequest('tool_code/invoke', { tool: 'getProjectXml', params: {} });
    //     console.log('getProjectXml result:', result);
    // } catch (error) {
    //     console.error('Failed to invoke getProjectXml', error);
    // }
}
