import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import DataError from './ui/DataError';
import './ui/styles/colors.css';
import './ui/styles/base.css';
import './ui/styles/layout.css';
import './ui/styles/map.css';
import './ui/styles/panel.css';
import './ui/styles/screens.css';
import './ui/styles/end.css';
import './ui/styles/fights.css';
import './ui/styles/clarity.css';
import './ui/styles/grey.css';
import './ui/styles/town-art.css';

const root = createRoot(document.getElementById('root')!);

// The app is loaded this way so that if game-data.json is broken,
// we show the list of problems instead of a blank page.
import('./ui/App')
  .then(({ default: App }) => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  })
  .catch((err: unknown) => {
    root.render(<DataError message={err instanceof Error ? err.message : String(err)} />);
  });
