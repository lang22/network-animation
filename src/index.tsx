import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './assets/styles/index.css';
import './assets/styles/lab.css';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

// 部署在子路径（如 GitHub Pages 的 /network-animation/）时，路由也要带上 basename
const basename = __PUBLIC_PATH__.replace(/\/$/, '') || undefined;

root.render(
  <React.StrictMode>
    <BrowserRouter basename={basename} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
