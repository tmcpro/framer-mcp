import React, { useState, useEffect } from 'react';
import './App.css';
import { WsClient } from '../connection/ws';
import { dispatch } from '../handlers';
import { nanoid } from 'nanoid';
import { initFramerPlugin } from '../utils/framer-utils';

declare global {
    interface Window {
        parentPort: (action: string, data?: any) => void;
    }
}

export default function App() {
    const [status, setStatus] = useState<'connecting' | 'online' | 'offline'>('connecting');
    const [copied, setCopied] = useState(false);
    const [mcpUrl, setMcpUrl] = useState('');

    useEffect(() => {
        // Call the new utility function
        initFramerPlugin(setMcpUrl, setStatus);

        window.onmessage = (event) => {
            if (event.data.type === 'status_update') {
                setStatus(event.data.status);
            }
        };
    }, []);

    const handleCopy = () => {
        navigator.clipboard.writeText(mcpUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleCollapse = () => {
        window.parentPort('collapse');
    };

    return (
        <div className="container">
            <div className="header">
                <h3>Framer MCP</h3>
                <div className={`status-dot ${status}`}></div>
            </div>
            <p className="status-text">Status: {status}</p>
            <div className="url-container">
                <input type="text" value={mcpUrl} readOnly />
                <button onClick={handleCopy}>{copied ? 'Copied!' : 'Copy'}</button>
            </div>
            <p style={{ fontSize: 12, color: '#667' }}>
                In legacy mode, the URL includes id/secret for convenience. When the server runs with AUTH_PROVIDER=none or cf-access, you can call /v1/invoke without them.
            </p>
            <button className="collapse-button" onClick={handleCollapse}>Collapse</button>
        </div>
    );
}
