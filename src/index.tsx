import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App'; // must match App.tsx exactly (case-sensitive in tooling)
import reportWebVitals from './reportWebVitals'; // remove this line if you don’t have the file
import './index.css'; // optional

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
      <App />
  </React.StrictMode>
);

// If you don't have reportWebVitals.ts, delete the next line.
reportWebVitals?.();
