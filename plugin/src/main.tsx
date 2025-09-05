import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './ui/App';
import 'framer-plugin/framer.css';
import { framer } from 'framer-plugin';

framer.showUI({
    width: 260,
    height: 160,
    position: 'bottom right',
});

const container = document.getElementById('root');
if (!container) throw new Error('Root element not found');
const root = createRoot(container);
root.render(<App />);