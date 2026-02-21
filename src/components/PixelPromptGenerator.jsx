import { useMemo, useState } from 'react';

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

export default function PixelPromptGenerator() {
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
    if (!textToCopy) return;

    await navigator.clipboard.writeText(textToCopy);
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
    <div className="tool-shell">
      <h2>🎮 Pixel Prompt Generator</h2>
      <p>Fast prompts for retro sprite workflows.</p>

      <div className="section">
        <label className="section-title" htmlFor="subject">
          Subject
        </label>
        <input
          type="text"
          id="subject"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          placeholder="e.g., wooden treasure chest"
        />

        <CheckboxGroup
          title="Perspective"
          options={sections.perspectives}
          selected={selected}
          onToggle={toggleSelected}
        />
        <CheckboxGroup
          title="Style"
          options={sections.styles}
          selected={selected}
          onToggle={toggleSelected}
        />
        <CheckboxGroup
          title="Vibe"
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
          {isLoadingAi ? 'Refining…' : '✨ Refine'}
        </button>

        <textarea
          readOnly
          value={output}
          placeholder="Generated prompt"
          className="output-small"
        />

        <textarea
          readOnly
          value={aiOutput}
          placeholder="AI-refined prompt"
          className="output-small"
        />

        {error && <p className="error">{error}</p>}

        <button type="button" className="copy" onClick={copyToClipboard}>
          📋 Copy
        </button>
      </div>
    </div>
  );
}
