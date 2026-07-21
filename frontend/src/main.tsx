import ReactDOM from 'react-dom/client';
import { ReactFlowProvider } from '@xyflow/react';
import App from './App';
// @ts-expect-error side-effect CSS import
import './index.css';

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found – check index.html');

ReactDOM.createRoot(root).render(
  <ReactFlowProvider>
    <App />
  </ReactFlowProvider>
);
