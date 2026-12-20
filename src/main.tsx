import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createDependencies } from '@composition/createDependencies';
import { App } from '@presentation/App';
import { DependenciesProvider } from '@presentation/dependencies/DependenciesProvider';
import '@presentation/styles/index.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element in index.html');

createRoot(root).render(
  <StrictMode>
    <DependenciesProvider dependencies={createDependencies()}>
      <App />
    </DependenciesProvider>
  </StrictMode>,
);
