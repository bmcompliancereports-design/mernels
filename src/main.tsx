// Must load first: keeps the full motion experience on every computer.
import './lib/forceMotion';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
