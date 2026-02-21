import { useMemo, useState } from 'react';
import './App.css';

const sections = {
  perspectives: [
    { id: 'p1', value: 'low top-down', label: 'Low Top-Down (RPG)' },
    { id: 'p2', value: 'side-on view', label: 'Side-on View (Platformer)' },
    { id: 'p3', value: 'centered on canvas', label: 'Centered on Canvas' },
  ],
  styles: [
    { id: 's1', value: '4-color palette', label: '4-Color Palette' },
    { id: 's2', value: 'thick outlines', label: 'Thick Outlines' },
    { id: 's3', value: 'flat shading', label: 'Flat Shading' },
    { id: 's4', value: 'dithered shadows', label: 'Dithered Shadows' },
  ],
  vibes: [
    { id: 'v1', value: 'Game Boy Color aesthetic', label: 'GBC Aesthetic' },
    { id: 'v2', value: 'Pokemon Crystal style', label: 'Pokemon Crystal Style' },
    { id: 'v3', value: '16-bit style', label: '16-bit Style' },
  ],
};

const defaultSelected = new Set(['s1', 'v1']);

function CheckboxGroup({ title, options, selected, onToggle }) {
  return (
    <>
      <label className="section-title">{title}</label>
      <div className="checkbox-group">
        {options.map((option) => (
          <div key={option.id}>
            <input
              type="checkbox"
              id={option.id}
              checked={selected.has(option.id)}
              onChange={() => onToggle(option.id)}
            />
            <label className="checkbox-label" htmlFor={option.id}>
              {option.label}
            </label>
          </div>
        ))}
      </div>
    </>
  );
}

function App() {
  const [subject, setSubject] = useState('');
  const [selected, setSelected] = useState(defaultSelected);
  const [output, setOutput] = useState('');
  const [aiOutput, setAiOutput] = useState('');
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [error, setError] = useState('');

  const allOptions = useMemo(
    () => [...sections.perspectives, ...sections.styles, ...sections.vibes],
    [],
  );

  const toggleSelected = (id) => {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const buildPrompt = () => {
    const selectedKeywords = allOptions
      .filter((option) => selected.has(option.id))
      .map((option) => option.value);

    const cleanSubject = subject.trim() || '[Subject]';
    const finalPrompt =
      selectedKeywords.length > 0
        ? `${cleanSubject}, ${selectedKeywords.join(', ')}`
        : cleanSubject;

    setOutput(finalPrompt);
    setAiOutput('');
    setError('');
    return finalPrompt;
  };

  const copyToClipboard = async () => {
    const textToCopy = aiOutput || output;
    if (!textToCopy) {
      return;
    }

    await navigator.clipboard.writeText(textToCopy);
    alert('Prompt copied to clipboard!');
  };

  const enhanceWithAi = async () => {
    const prompt = output || buildPrompt();

    setIsLoadingAi(true);
    setError('');

    try {
      const response = await fetch('/api/refine-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to refine prompt');
      }

      setAiOutput(data.refinedPrompt);
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setIsLoadingAi(false);
    }
  };

  return (
    <div className="container">
      <h1>🎮 PixelLab Prompt Generator</h1>
      <p>
        Build your GB Studio prompts effortlessly without having to memorize the
        technical keywords.
      </p>

      <div className="section">
        <label className="section-title" htmlFor="subject">
          1. What is the subject?
        </label>
        <input
          type="text"
          id="subject"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          placeholder="e.g., Scraggles the Shih Tzu, or a small wooden treasure chest"
        />

        <CheckboxGroup
          title="2. Perspective & Framing"
          options={sections.perspectives}
          selected={selected}
          onToggle={toggleSelected}
        />
        <CheckboxGroup
          title="3. Style & Mechanics"
          options={sections.styles}
          selected={selected}
          onToggle={toggleSelected}
        />
        <CheckboxGroup
          title="4. Vibe & Era"
          options={sections.vibes}
          selected={selected}
          onToggle={toggleSelected}
        />

        <button type="button" onClick={buildPrompt}>
          Generate Prompt
        </button>

        <button
          type="button"
          className="secondary"
          onClick={enhanceWithAi}
          disabled={isLoadingAi}
        >
          {isLoadingAi ? 'Refining…' : '✨ Refine with Gemini Flash Lite'}
        </button>

        <textarea
          readOnly
          value={output}
          placeholder="Your generated prompt will appear here..."
        />

        <textarea
          readOnly
          value={aiOutput}
          placeholder="Your AI-refined prompt will appear here..."
        />

        {error && <p className="error">{error}</p>}

        <button type="button" className="copy" onClick={copyToClipboard}>
          📋 Copy to Clipboard
        </button>
      </div>

      <div className="cheatsheet">
        <h3>📚 Quick Cheatsheet</h3>
        <p>
          <strong>Init-Image (Initial Image):</strong>
          <br />
          Gives the AI a rough sketch or block of colors to paint over. <br />
          <em>Strength 600-800:</em> Strict adherence to your layout/colors
          (Best for GBC limits).
          <br />
          <em>Strength 200-400:</em> AI will hallucinate its own details and
          colors (Avoid if strictly maintaining 4 colors).
        </p>

        <p>
          <strong>Reference Image:</strong>
          <br />
          The AI looks at this image to copy its "vibe" or style to a
          completely new object. It does not trace over it.
        </p>

        <p>
          <strong>Golden Rules:</strong>
          <br />• Canvas Size: 16x16 or 32x32 for characters.
          <br />• Post-Processing: Always run the{' '}
          <strong>Reduce Colors Tool</strong> in Aseprite down to 4 colors
          after generating, as the AI will always try to sneak in extra colors.
        </p>
      </div>
    </div>
  );
}

export default App;
