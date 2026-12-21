import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
    throw new Error('The required #root element was not found.');
}

const initialTheme = localStorage.getItem('site-theme') === 'light' ? 'light' : 'dark';
document.body.classList.toggle('light-theme', initialTheme === 'light');
document.documentElement.dataset.theme = initialTheme;

createRoot(rootElement).render(
    <StrictMode>
        <App />
    </StrictMode>
);
