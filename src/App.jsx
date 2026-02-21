import { useState } from 'react';
import DragonPromptBuilder from './components/DragonPromptBuilder';
import PixelPromptGenerator from './components/PixelPromptGenerator';
import './App.css';

const apps = [
  {
    key: 'dashboard',
    title: 'Dashboard',
    description: 'Simple hub for your lightweight prompt tools.',
  },
  {
    key: 'pixel',
    title: 'Pixel Prompt Generator',
    description: 'Build retro sprite prompt strings quickly.',
  },
  {
    key: 'dragon',
    title: 'Dragon Outfit Prompt Builder',
    description: 'Generate dragon outfit prompt variants with controls.',
  },
];

export default function App() {
  const [active, setActive] = useState('dashboard');

  return (
    <div className="dashboard-root">
      <header className="dashboard-header">
        <h1>🧰 Prompt Helper Hub</h1>
        <p>A minimal home for your simple tools.</p>
      </header>

      <main className="dashboard-layout">
        <nav className="dashboard-nav">
          {apps.map((app) => (
            <button
              key={app.key}
              type="button"
              className={active === app.key ? 'nav-item active' : 'nav-item'}
              onClick={() => setActive(app.key)}
            >
              <span>{app.title}</span>
              <small>{app.description}</small>
            </button>
          ))}
        </nav>

        <section className="dashboard-content">
          {active === 'dashboard' && (
            <div className="tool-shell">
              <h2>Welcome</h2>
              <p>Use the left panel to switch between your apps.</p>
              <div className="mini-cards">
                <article>
                  <h3>🎮 Pixel Prompt Generator</h3>
                  <p>For retro sprite prompt composition.</p>
                </article>
                <article>
                  <h3>🐉 Dragon Outfit Prompt Builder</h3>
                  <p>For outfit-driven dragon prompt generation.</p>
                </article>
              </div>
            </div>
          )}

          {active === 'pixel' && <PixelPromptGenerator />}
          {active === 'dragon' && <DragonPromptBuilder />}
        </section>
      </main>
    </div>
  );
}
