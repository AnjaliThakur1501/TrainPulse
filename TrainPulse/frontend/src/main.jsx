import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { initServices } from './services/trainService'

const root = createRoot(document.getElementById('root'));

initServices().then(() => {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}).catch(err => {
  console.error('Service initialization failed, rendering fallback', err);
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});
