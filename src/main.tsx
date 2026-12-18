import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {CatalogProvider} from './context/CatalogContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <CatalogProvider>
    <App />
  </CatalogProvider>,
);
