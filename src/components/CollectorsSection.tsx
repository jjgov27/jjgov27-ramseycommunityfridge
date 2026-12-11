import React, { useState, useRef } from 'react';
import { Plus, Trash2, Upload, FileDown, Search, AlertTriangle } from 'lucide-react';
import { Collector } from '../types';

interface Props {
  collectors: Collector[];
  onAdd: (name: string) => void | Promise<void>;
  onDelete: (id: number) => void | Promise<void>;
  onImport: (csv: string) => Promise<number>;
}

export const CollectorsSection: React.FC<Props> = ({ collectors, onAdd, onDelete, onImport }) => {
  const [name, setName] = useState('');
  const [search, setSearch] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [importing, setImporting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleAdd = async () => {
    const n = name.trim();
    if (!n) return;
    if (collectors.some(c => c.name.toLowerCase() === n.toLowerCase())) {
      setMsg(`⚠️ "${n}" is already on the list`);
      setTimeout(() => setMsg(null), 3000);
      return;
    }
    await onAdd(n);
    setName('');
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = ev => { setImportText((ev.target?.result as string) || ''); setConfirmReplace(false); };
    reader.readAsText(f);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleImport = async () => {
    if (!confirmReplace) { setConfirmReplace(true); return; }
    setImporting(true);
    try {
      const count = await onImport(importText);
      setMsg(`✅ Imported ${count} collectors (existing list replaced)`);
      setImportText(''); setShowImport(false); setConfirmReplace(false);
    } catch (err) { setMsg(`❌ Import failed: ${String(err)}`); }
    setImporting(false);
    setTimeout(() => setMsg(null), 4000);
  };

  const handleExport = () => {
    const lines = ['Name', ...collectors.map(c => `"${c.name.replace(/"/g, '""')}"`)];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'collectors.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = collectors.filter(c => c.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className="space-y-3">
      {msg && (
        <div className={`px-3 py-2 text-xs text-center font-medium rounded-lg ${msg.startsWith('✅') ? 'bg-success/10 text-success' : msg.startsWith('⚠️') ? 'bg-warning/10 text-warning' : 'bg-error/10 text-error'}`}>{msg}</div>
      )}

      <div className="flex gap-2">
        <button className="btn btn-sm flex-1 bg-sky-500 hover:bg-sky-600 border-sky-600 text-white" onClick={() => setShowImport(!showImport)}>
          <Upload size={14} /> Import Collectors
        </button>
        {collectors.length > 0 && (
          <button className="btn btn-sm btn-outline border-sky-300 text-sky-600 hover:bg-sky-50" onClick={handleExport}>
            <FileDown size={14} /> Export
          </button>
        )}
      </div>

      {showImport && (
        <div className="rounded-xl border-2 border-amber-200 bg-amber-50/50 p-4 space-y-3">
          <h3 className="font-bold text-sm">📥 Import Collectors from CSV</h3>
          <p className="text-xs text-base-content/60">One name per line (a "Name" header row is optional). Names are auto-capitalised.</p>
          <input ref={fileRef} type="file" accept=".csv,.txt" className="file-input file-input-bordered file-input-sm w-full" onChange={handleFile} />
          <textarea className="textarea textarea-bordered w-full text-xs font-mono h-28" placeholder={'Or paste here, one per line, e.g.\nRamsey Foodbank\nSalvation Army'} value={importText} onChange={e => { setImportText(e.target.value); setConfirmReplace(false); }} />
          {collectors.length > 0 && (
            <div className="flex items-start gap-2 p-2 rounded-lg bg-warning/10 border border-warning/30">
              <AlertTriangle size={14} className="text-warning mt-0.5 flex-shrink-0" />
              <span className="text-xs text-warning">This will <strong>replace all {collectors.length} existing collectors</strong> with the imported list. Past outward records are not changed.</span>
            </div>
          )}
          <button className={`btn btn-sm w-full ${confirmReplace ? 'bg-red-500 hover:bg-red-600 border-red-600' : 'bg-sky-500 hover:bg-sky-600 border-sky-600'} text-white`} onClick={handleImport} disabled={!importText.trim() || importing}>
            {importing ? (<><span className="loading loading-spinner loading-xs" /> Importing...</>) : confirmReplace ? '⚠️ Click Again to Confirm Replace' : (<><Upload size={14} /> Import & Replace</>)}
          </button>
          <button className="btn btn-ghost btn-xs w-full" onClick={() => { setShowImport(false); setImportText(''); setConfirmReplace(false); }}>Cancel</button>
        </div>
      )}

      <div className="rounded-xl border-2 border-sky-200 bg-sky-50/50 p-4 space-y-3">
        <h3 className="font-bold text-sm">➕ Add Collector (person or organisation)</h3>
        <p className="text-xs text-base-content/60">These appear in the "To (Collected By)" box on the Out tab. You can still type any other name there for a one-off.</p>
        <input className="input input-bordered input-sm w-full bg-white" placeholder="e.g. Ramsey Foodbank, Salvation Army, Jane Smith..." value={name}
          onChange={e => setName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') handleAdd(); }} />
        <button className="btn btn-sm w-full bg-sky-500 hover:bg-sky-600 border-sky-600 text-white" onClick={handleAdd} disabled={!name.trim()}>
          <Plus size={16} /> Add Collector
        </button>
      </div>

      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
        <input className="input input-bordered input-sm w-full pl-8" placeholder="Search collectors..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="space-y-1">
        {filtered.length === 0 ? (
          <div className="text-center text-base-content/60 py-6 text-sm">
            {collectors.length === 0 ? 'No collectors yet. Add your first one above or import a list!' : 'No matches.'}
          </div>
        ) : filtered.map(c => (
          <div key={c.id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-base-200 transition-colors border-b border-base-200 last:border-0">
            <span className="font-medium text-sm">🤝 {c.name}</span>
            {confirmDeleteId === c.id ? (
              <div className="flex gap-1">
                <button className="btn btn-xs bg-red-500 hover:bg-red-600 border-red-600 text-white" onClick={async () => { await onDelete(c.id); setConfirmDeleteId(null); }}>Delete</button>
                <button className="btn btn-xs btn-ghost" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
              </div>
            ) : (
              <button className="btn btn-ghost btn-xs text-red-400 hover:text-red-600" onClick={() => setConfirmDeleteId(c.id)}>
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
