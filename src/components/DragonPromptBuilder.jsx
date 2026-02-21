import { useEffect, useMemo, useState } from 'react';

const LS_KEY = 'dragonPromptBuilder_v1';

const DEFAULT_DATA = {
  categories: [
    {
      name: 'Cute Toddler Basics',
      items: [
        { kind: 'theme', label: 'cute toddler clothes (soft pastels, practical, daycare-ready)' },
        { kind: 'theme', label: 'cozy knitwear toddler set (chunky cardigan + diaper cover + socks)' },
        { kind: 'outfit', label: 'corduroy overalls with knee patches over a pastel striped tee, rolled cuffs, tiny sneakers' },
        { kind: 'concept', label: 'cozy hoodie set (vary prints, ribbing, drawstrings, color blocking)' },
      ],
    },
    {
      name: 'Playtime & Daycare',
      items: [
        { kind: 'theme', label: 'daycare playtime fits (durable, messy-cute, comfy)' },
        { kind: 'outfit', label: 'paint-splatter art smock with big pockets over soft shorts, slip-on shoes, bib bandana' },
        { kind: 'concept', label: 'art smock variations (different splatters, tools, pocket shapes, colorways)' },
      ],
    },
    {
      name: 'Seasonal & Holiday',
      items: [
        { kind: 'theme', label: 'winter toddler bundle (puffy layers, warm knits, cute mittens)' },
        { kind: 'outfit', label: 'snowy marshmallow snowsuit with wing portals, knit scarf, tiny boots, mitten clips' },
        { kind: 'concept', label: 'beach day variations (different prints, floaties, sunhats, sandals)' },
      ],
    },
  ],
};

const clone = (obj) => JSON.parse(JSON.stringify(obj));

const loadData = () => {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return clone(DEFAULT_DATA);
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.categories)) return clone(DEFAULT_DATA);
    return parsed;
  } catch {
    return clone(DEFAULT_DATA);
  }
};

const clampInt = (v, min, max, fallback) => {
  const n = parseInt(v, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, n));
};

function buildCommonConstraints(opts) {
  const bits = [];
  if (opts.togTailWings) bits.push('Clothing must support horns, wings, frills, and tail visibility with proper cutouts and pass-throughs.');
  if (opts.togToddlerSafe) bits.push('Keep materials toddler-safe, soft, and comfortable with no sharp hardware.');
  if (opts.togTextures) bits.push('Emphasize realistic fabric textures, stitching, ribbing, quilting, and gentle wear.');
  if (opts.togNoLogos) bits.push('No text, logos, or watermarks.');
  return bits.join(' ');
}

function compHint(composition) {
  const map = {
    grid: 'Present in a clean lineup/grid for comparison.',
    single: 'Single centered full-body character.',
    studio: 'Studio product-photo style, full-body on black.',
    soft: 'Soft nursery backdrop with subtle props.',
  };
  return map[composition] || '';
}

function templateA(theme, opts, nDragons) {
  const lock = opts.togPose ? 'Keep faces, pose, and body proportions consistent. ' : '';
  const studio = opts.togStudio ? 'Use a studio character-sheet vibe. ' : '';
  return `Regenerate the reference image of ${nDragons} baby green dragons. ${lock}${studio}Give each dragon a unique outfit in this theme: ${theme}. ${compHint(opts.composition)} Outfits should read as cute practical toddler clothing. ${buildCommonConstraints(opts)} ${opts.extraNotes ? `Extra style notes: ${opts.extraNotes}.` : ''}`.trim();
}

function templateB(concept, opts, nVars) {
  const lock = opts.togPose ? 'Keep face, pose, and body proportions consistent across variations. ' : '';
  const studio = opts.togStudio ? 'Studio product-photo vibe, full-body. ' : '';
  return `Regenerate the baby green dragon reference. Create ${nVars} outfit variations from this concept: ${concept}. Change colorway, pattern, trims, and accessories in each variant. ${lock}${studio}${compHint(opts.composition)} ${buildCommonConstraints(opts)} ${opts.extraNotes ? `Extra style notes: ${opts.extraNotes}.` : ''}`.trim();
}

function templateC(outfit, opts) {
  const lock = opts.togPose ? 'Keep face and body proportions consistent with the reference. ' : '';
  const studio = opts.togStudio ? 'Studio product-photo vibe, full-body. ' : '';
  return `Regenerate the baby green dragon reference as a single character wearing this head-to-toe outfit: ${outfit}. ${lock}${studio}${compHint(opts.composition)} Make it look custom-made and fitted for a toddler dragon body. ${buildCommonConstraints(opts)} ${opts.extraNotes ? `Extra style notes: ${opts.extraNotes}.` : ''}`.trim();
}

export default function DragonPromptBuilder() {
  const [data, setData] = useState(() => loadData());
  const [mode, setMode] = useState('A');
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [itemIndex, setItemIndex] = useState(0);
  const [customIdea, setCustomIdea] = useState('');
  const [extraNotes, setExtraNotes] = useState('');
  const [numDragons, setNumDragons] = useState(10);
  const [numVariations, setNumVariations] = useState(8);
  const [composition, setComposition] = useState('grid');
  const [togPose, setTogPose] = useState(true);
  const [togNoLogos, setTogNoLogos] = useState(true);
  const [togTextures, setTogTextures] = useState(true);
  const [togTailWings, setTogTailWings] = useState(true);
  const [togToddlerSafe, setTogToddlerSafe] = useState(true);
  const [togStudio, setTogStudio] = useState(false);
  const [output, setOutput] = useState('');
  const [status, setStatus] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newItemLabel, setNewItemLabel] = useState('');
  const [newItemKind, setNewItemKind] = useState('theme');

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
  }, [data]);

  const selectedCategory = data.categories[categoryIndex] || { items: [] };
  const selectedItem = selectedCategory.items[itemIndex];

  const opts = useMemo(
    () => ({ composition, extraNotes: extraNotes.trim(), togPose, togNoLogos, togTextures, togTailWings, togToddlerSafe, togStudio }),
    [composition, extraNotes, togPose, togNoLogos, togTextures, togTailWings, togToddlerSafe, togStudio],
  );

  const flash = (msg) => {
    setStatus(msg);
    setTimeout(() => setStatus((prev) => (prev === msg ? '' : prev)), 1600);
  };

  const generate = () => {
    const idea = customIdea.trim() || selectedItem?.label || 'cute toddler clothes';
    const dragons = clampInt(numDragons, 2, 20, 10);
    const vars = clampInt(numVariations, 2, 20, 8);

    const next = mode === 'A' ? templateA(idea, opts, dragons) : mode === 'B' ? templateB(idea, opts, vars) : templateC(idea, opts);
    setOutput(next);
    flash('Generated ✅');
  };

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const randomize = () => {
    const modes = ['A', 'B', 'C'];
    const newMode = modes[Math.floor(Math.random() * modes.length)];
    const nextCat = Math.floor(Math.random() * data.categories.length);
    const itemCount = data.categories[nextCat]?.items.length || 1;

    setMode(newMode);
    setCategoryIndex(nextCat);
    setItemIndex(Math.floor(Math.random() * itemCount));
    setComposition(['grid', 'single', 'studio', 'soft'][Math.floor(Math.random() * 4)]);
    setNumDragons([6, 8, 10, 12][Math.floor(Math.random() * 4)]);
    setNumVariations([4, 6, 8, 10][Math.floor(Math.random() * 4)]);
    setCustomIdea('');
    setExtraNotes('');
  };

  const addCategory = () => {
    const name = newCategoryName.trim();
    if (!name) return flash('Category name required');
    if (data.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) return flash('Category already exists');

    const next = clone(data);
    next.categories.push({ name, items: [] });
    setData(next);
    setCategoryIndex(next.categories.length - 1);
    setItemIndex(0);
    setNewCategoryName('');
    flash('Category added ✅');
  };

  const addItem = () => {
    const label = newItemLabel.trim();
    if (!label) return flash('Item label required');

    const next = clone(data);
    next.categories[categoryIndex].items.push({ kind: newItemKind, label });
    setData(next);
    setItemIndex(next.categories[categoryIndex].items.length - 1);
    setNewItemLabel('');
    flash('Item added ✅');
  };

  const deleteItem = () => {
    if (!selectedItem) return flash('Nothing selected');
    const next = clone(data);
    next.categories[categoryIndex].items.splice(itemIndex, 1);
    setData(next);
    setItemIndex(0);
    flash('Item deleted ✅');
  };

  const deleteCategory = () => {
    if (data.categories.length <= 1) return flash('Need at least 1 category');
    const next = clone(data);
    next.categories.splice(categoryIndex, 1);
    setData(next);
    setCategoryIndex(0);
    setItemIndex(0);
    flash('Category deleted ✅');
  };

  const copyOutput = async () => {
    if (!output.trim()) return;
    await navigator.clipboard.writeText(output);
    flash('Copied ✅');
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dragon_prompt_builder_data.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flash('Exported ✅');
  };

  const importJSON = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed.categories)) throw new Error('Bad format');
        setData(parsed);
        setCategoryIndex(0);
        setItemIndex(0);
        flash('Imported ✅');
      } catch {
        flash('Import failed');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const resetDefaults = () => {
    setData(clone(DEFAULT_DATA));
    setCategoryIndex(0);
    setItemIndex(0);
    setCustomIdea('');
    setExtraNotes('');
    setOutput('');
    flash('Reset ✅');
  };

  return (
    <div className="tool-shell dragon-theme">
      <div className="tool-header-row">
        <div>
          <h2>🐉 Dragon Outfit Prompt Builder</h2>
          <p>Pick mode + theme, then generate clean prompts.</p>
        </div>
        <div className="actions-inline">
          <button type="button" className="ghost" onClick={exportJSON}>Export JSON</button>
          <label className="ghost file-btn">
            Import JSON
            <input type="file" accept="application/json" onChange={importJSON} />
          </label>
          <button type="button" className="danger" onClick={resetDefaults}>Reset</button>
        </div>
      </div>

      <div className="dragon-grid">
        <section className="section">
          <div className="mode-row">
            {['A', 'B', 'C'].map((m) => (
              <label key={m}>
                <input type="radio" name="mode" checked={mode === m} onChange={() => setMode(m)} />
                <span>{m}</span>
              </label>
            ))}
            <button type="button" onClick={randomize}>🎲 Random</button>
          </div>

          <div className="two-col">
            <div>
              <label>Dragons (A)</label>
              <input type="number" min="2" max="20" value={numDragons} onChange={(e) => setNumDragons(e.target.value)} />
            </div>
            <div>
              <label>Variations (B)</label>
              <input type="number" min="2" max="20" value={numVariations} onChange={(e) => setNumVariations(e.target.value)} />
            </div>
          </div>

          <label>Composition</label>
          <select value={composition} onChange={(e) => setComposition(e.target.value)}>
            <option value="grid">Grid / lineup</option>
            <option value="single">Single centered</option>
            <option value="studio">Studio full-body</option>
            <option value="soft">Soft nursery backdrop</option>
          </select>

          <div className="two-col">
            <div>
              <label>Category</label>
              <select value={categoryIndex} onChange={(e) => { setCategoryIndex(Number(e.target.value)); setItemIndex(0); }}>
                {data.categories.map((cat, idx) => (
                  <option key={cat.name} value={idx}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label>Item</label>
              <select value={itemIndex} onChange={(e) => setItemIndex(Number(e.target.value))}>
                {selectedCategory.items.map((item, idx) => (
                  <option key={`${item.kind}-${idx}`} value={idx}>[{item.kind}] {item.label}</option>
                ))}
              </select>
            </div>
          </div>

          <label>Custom override</label>
          <input type="text" value={customIdea} onChange={(e) => setCustomIdea(e.target.value)} placeholder="optional custom idea" />
          <label>Extra style notes</label>
          <input type="text" value={extraNotes} onChange={(e) => setExtraNotes(e.target.value)} placeholder="optional style notes" />

          <div className="toggle-grid">
            <label><input type="checkbox" checked={togPose} onChange={(e) => setTogPose(e.target.checked)} /> Lock pose/face</label>
            <label><input type="checkbox" checked={togNoLogos} onChange={(e) => setTogNoLogos(e.target.checked)} /> No text/logos</label>
            <label><input type="checkbox" checked={togTextures} onChange={(e) => setTogTextures(e.target.checked)} /> Rich textures</label>
            <label><input type="checkbox" checked={togTailWings} onChange={(e) => setTogTailWings(e.target.checked)} /> Wings/tail visible</label>
            <label><input type="checkbox" checked={togToddlerSafe} onChange={(e) => setTogToddlerSafe(e.target.checked)} /> Toddler-safe</label>
            <label><input type="checkbox" checked={togStudio} onChange={(e) => setTogStudio(e.target.checked)} /> Studio vibe</label>
          </div>

          <div className="actions-inline">
            <button type="button" onClick={generate}>Generate Prompt</button>
            <button type="button" className="secondary" onClick={copyOutput}>Copy</button>
            <button type="button" className="ghost" onClick={() => setOutput('')}>Clear</button>
          </div>

          <div className="two-col">
            <div>
              <label>Add category</label>
              <input type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="Holiday Fits" />
              <button type="button" className="secondary" onClick={addCategory}>Add Category</button>
            </div>
            <div>
              <label>Add item to selected category</label>
              <input type="text" value={newItemLabel} onChange={(e) => setNewItemLabel(e.target.value)} placeholder="tiny astronaut onesie" />
              <select value={newItemKind} onChange={(e) => setNewItemKind(e.target.value)}>
                <option value="theme">Theme</option>
                <option value="outfit">Outfit</option>
                <option value="concept">Outfit Concept</option>
              </select>
              <button type="button" className="secondary" onClick={addItem}>Add Item</button>
            </div>
          </div>

          <div className="actions-inline">
            <button type="button" className="ghost" onClick={deleteItem}>Delete Selected Item</button>
            <button type="button" className="ghost" onClick={deleteCategory}>Delete Selected Category</button>
          </div>
        </section>

        <aside className="section">
          <div className="status-row">
            <strong>Output Prompt</strong>
            <span>{status}</span>
          </div>
          <textarea value={output} onChange={(e) => setOutput(e.target.value)} className="output-large" />
        </aside>
      </div>
    </div>
  );
}
