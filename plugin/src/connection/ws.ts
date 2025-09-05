

export class WsClient {
    private ws: WebSocket | null = null;
    private url: string;
    private messageHandler: MessageHandler;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 10;
    private reconnectTimeout: number | null = null;
    private heartbeatInterval: number | null = null; // This will be removed
    public onStatusChange: (status: 'connecting' | 'online' | 'offline') => void = () => {};
    private jsonRpcResponseHandlers = new Map<string, (response: any) => void>();
    private nextRequestId = 1;

    sendJsonRpcRequest(method: string, params: any): Promise<any> {
        return new Promise((resolve, reject) => {
            const id = (this.nextRequestId++).toString();
            const request = {
                jsonrpc: '2.0',
                method,
                params,
                id,
            };

            this.jsonRpcResponseHandlers.set(id, (response) => {
                if (response.error) {
                    reject(new Error(response.error.message || 'JSON-RPC error'));
                } else {
                    resolve(response.result);
                }
                this.jsonRpcResponseHandlers.delete(id);
            });

            this.ws?.send(JSON.stringify(request));
        });
    }

    constructor(baseUrl: string, userId: string, secret: string) {
        this.url = `${baseUrl.replace('http', 'ws')}/v1/connect/plugin?user_id=${encodeURIComponent(userId)}&secret=${secret}`;
    }

    connect() {
        this.onStatusChange('connecting');
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
            console.log('Framer MCP: WebSocket connected.');
            this.onStatusChange('online');
            this.reconnectAttempts = 0;
            if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
            // Heartbeat from client is not needed, server will ping us.
        };

        this.ws.onmessage = async (event) => {
            try {
                const response = JSON.parse(event.data.toString());
                // Dispatch response to a handler based on its ID
                this.jsonRpcResponseHandlers.get(response.id)?.(response);
            } catch (error) {
                console.error('Framer MCP: Error handling JSON-RPC response', error);
            }
        };

        this.ws.onclose = () => {
            console.log('Framer MCP: WebSocket disconnected.');
            this.onStatusChange('offline');
            this.scheduleReconnect();
        };

        this.ws.onerror = (error) => {
            console.error('Framer MCP: WebSocket error', error);
            this.ws?.close();
        };
    }

    private scheduleReconnect() {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error('Framer MCP: Max reconnect attempts reached.');
            return;
        }
        const backoff = Math.min(500 * Math.pow(2, this.reconnectAttempts), 5000);
        console.log(`Framer MCP: Reconnecting in ${backoff}ms...`);
        this.reconnectTimeout = setTimeout(() => {
            this.reconnectAttempts++;
            this.connect();
        }, backoff);
    }

    disconnect() {
        if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
        this.ws?.close();
    }
}
