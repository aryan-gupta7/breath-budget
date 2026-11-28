import './zodConfig.js';
import { Component, StrictMode, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './components/arc/foundation.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import { App } from './App.js';
import { LiveRegionProvider } from './components/LiveRegion.js';
import { applyTheme, readThemePref } from './state/theme.js';

applyTheme(readThemePref());
document.documentElement.dataset['accent'] = 'green';

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('UI error', error.name, info.componentStack?.slice(0, 200));
  }
  override render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="main">
        <h1>Something went wrong</h1>
        <p>Your saved profile is safe.</p>
        <button
          type="button"
          className="text-btn"
          onClick={() => {
            window.location.reload();
          }}
        >
          Reload the page
        </button>
      </main>
    );
  }
}

const root = document.getElementById('root');
if (root !== null) {
  createRoot(root).render(
    <StrictMode>
      <Boundary>
        <LiveRegionProvider>
          <App />
        </LiveRegionProvider>
      </Boundary>
    </StrictMode>,
  );
}
