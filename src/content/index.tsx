import { createRoot } from 'react-dom/client';
import { Cat } from './Cat';
import { useChromeStorage } from '../hooks/useChromeStorage';

function CatApp() {
  const { settings, loading } = useChromeStorage();

  if (loading || !settings.enabled) return null;

  return <Cat settings={settings} />;
}

const container = document.createElement('div');
container.id = 'wrc-root';
Object.assign(container.style, {
  position: 'fixed',
  top: '0',
  left: '0',
  width: '0',
  height: '0',
  overflow: 'visible',
  zIndex: '2147483647',
  pointerEvents: 'none',
});
document.body.appendChild(container);

createRoot(container).render(<CatApp />);
