import React, { useState, useMemo } from 'react';
import { Users, Trash2, Pencil, Save, X, ChevronDown, ChevronUp } from 'lucide-react';
import { VisitorWeek, Volunteer } from '../types';

interface Props {
  visitors: VisitorWeek[];
  volunteers: Volunteer[];
  activeVolunteer: string;
  onAdd: (weekDate: string, total: number, newV: number, male: number, female: number, recordedBy: string, notes: string) => Promise<void>;
  onUpdate: (id: number, weekDate: string, total: number, newV: number, male: number, female: number, recordedBy: string, notes: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const isoToGB = (iso: string) => {
  if (!iso || !iso.includes('-')) return iso;
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};
const gbToISO = (gb: string) => {
  if (!gb || !gb.includes('/')) return gb;
  const [d, m, y] = gb.split('/');
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
};
const parseGB = (gb: string) => {
  const p = (gb || '').split('/');
  if (p.length !== 3) return 0;
  return new Date(Number(p[2]), Number(p[1]) - 1, Number(p[0])).getTime();
};
const num = (s: string) => { const n = parseInt(s, 10); return isNaN(n) || n < 0 ? 0 : n; };

export const VisitorsPanel: React.FC<Props> = ({ visitors, volunteers, activeVolunteer, onAdd, onUpdate, onDelete }) => {
  const [open, setOpen] = useState(true);
  const [date, setDate] = useState(todayISO());
  const [total, setTotal] = useState('');
  const [newV, setNewV] = useState('');
  const [male, setMale] = useState('');
  const [female, setFemale] = useState('');
  const [recordedBy, setRecordedBy] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [edit, setEdit] = useState({ date: '', total: '', newV: '', male: '', female: '', recordedBy: '', notes: '' });
  const [confirmDel, setConfirmDel] = useState<number | null>(null);

  const by = recordedBy || activeVolunteer;
  const tN = num(total), nN = num(newV), mN = num(male), fN = num(female);
  const mfMismatch = total !== '' && (male !== '' || female !== '') && mN + fN !== tN;
  const newTooBig = total !== '' && nN > tN;

  const sorted = useMemo(() => [...visitors].sort((a, b) => parseGB(b.week_date) - parseGB(a.week_date)), [visitors]);
  const recent = sorted.slice(0, 8);

  const submit = async () => {
    setError('');
    if (!date) { setError('Please pick the week date'); return; }
    if (total === '' || tN === 0) { setError('Please enter the total number of visitors'); return; }
    if (newTooBig) { setError('New visitors can’t be more than the total'); return; }
    setSaving(true);
    try {
      await onAdd(isoToGB(date), tN, nN, mN, fN, by, notes.trim());
      setTotal(''); setNewV(''); setMale(''); setFemale(''); setNotes('');
    } catch (e: any) {
      setError('Could not save — please try again');
    } finally { setSaving(false); }
  };

  const startEdit = (v: VisitorWeek) => {
    setEditId(v.id);
    setEdit({ date: gbToISO(v.week_date), total: String(v.total), newV: String(v.new_visitors), male: String(v.male), female: String(v.female), recordedBy: v.recorded_by, notes: v.notes });
  };
  const saveEdit = async () => {
    if (editId === null) return;
    setSaving(true);
    try {
      await onUpdate(editId, isoToGB(edit.date), num(edit.total), num(edit.newV), num(edit.male), num(edit.female), edit.recordedBy, edit.notes);
      setEditId(null);
    } finally { setSaving(false); }
  };

  const inp = 'input input-bordered input-sm w-full';
  return (
    <div className="card bg-gradient-to-br from-teal-50 to-cyan-50 border border-teal-200 shadow-sm mb-3">
      <div className="card-body p-3 space-y-2">
        <button className="flex items-center justify-between w-full" onClick={() => setOpen(o => !o)}>
          <span className="flex items-center gap-2 font-bold text-sm text-teal-800"><Users size={16} /> Weekly Visitors</span>
          {open ? <ChevronUp size={16} className="text-teal-700" /> : <ChevronDown size={16} className="text-teal-700" />}
        </button>
        {open && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              <div className="col-span-2 sm:col-span-1">
                <label className="text-[11px] font-semibold text-teal-700">Week of</label>
                <input type="date" className={inp} value={date} onChange={e => setDate(e.target.value)} />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-teal-700">Total visitors</label>
                <input type="number" min={0} inputMode="numeric" className={inp} placeholder="e.g. 45" value={total} onChange={e => setTotal(e.target.value)} />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-teal-700">New visitors</label>
                <input type="number" min={0} inputMode="numeric" className={inp} placeholder="e.g. 6" value={newV} onChange={e => setNewV(e.target.value)} />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-teal-700">Male</label>
                <input type="number" min={0} inputMode="numeric" className={inp} placeholder="e.g. 20" value={male} onChange={e => setMale(e.target.value)} />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-teal-700">Female</label>
                <input type="number" min={0} inputMode="numeric" className={inp} placeholder="e.g. 25" value={female} onChange={e => setFemale(e.target.value)} />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-teal-700">Recorded By</label>
                <select className="select select-bordered select-sm w-full" value={by} onChange={e => setRecordedBy(e.target.value)}>
                  <option value="">—</option>
                  {volunteers.map(v => <option key={v.id} value={v.initials}>{v.initials} – {v.name}</option>)}
                  {by && !volunteers.some(v => v.initials === by) && <option value={by}>{by}</option>}
                </select>
              </div>
            </div>
            <div className="flex gap-2 items-end">
              <input className="input input-bordered input-sm flex-1" placeholder="Notes (optional)" value={notes} onChange={e => setNotes(e.target.value)} />
              <button className="btn btn-sm bg-teal-600 hover:bg-teal-700 text-white border-0" disabled={saving} onClick={submit}>
                {saving ? 'Saving…' : '➕ Add Week'}
              </button>
            </div>
            {mfMismatch && <p className="text-[11px] text-amber-700 font-medium">⚠️ Male ({mN}) + Female ({fN}) = {mN + fN}, but total is {tN}. You can still save if that's correct.</p>}
            {newTooBig && <p className="text-[11px] text-red-600 font-medium">⚠️ New visitors ({nN}) is more than the total ({tN}).</p>}
            {error && <p className="text-[11px] text-red-600 font-medium">{error}</p>}

            {recent.length > 0 && (
              <div className="overflow-x-auto">
                <table className="table table-xs w-full bg-white rounded">
                  <thead><tr className="text-[10px]"><th>Week of</th><th className="text-center">Total</th><th className="text-center">New</th><th className="text-center">Returning</th><th className="text-center">Male</th><th className="text-center">Female</th><th>By</th><th>Notes</th><th></th></tr></thead>
                  <tbody>
                    {recent.map(v => editId === v.id ? (
                      <tr key={v.id} className="text-[11px] bg-yellow-50">
                        <td><input type="date" className="input input-bordered input-xs w-28" value={edit.date} onChange={e => setEdit({ ...edit, date: e.target.value })} /></td>
                        <td><input type="number" className="input input-bordered input-xs w-14" value={edit.total} onChange={e => setEdit({ ...edit, total: e.target.value })} /></td>
                        <td><input type="number" className="input input-bordered input-xs w-14" value={edit.newV} onChange={e => setEdit({ ...edit, newV: e.target.value })} /></td>
                        <td className="text-center text-base-content/40">—</td>
                        <td><input type="number" className="input input-bordered input-xs w-14" value={edit.male} onChange={e => setEdit({ ...edit, male: e.target.value })} /></td>
                        <td><input type="number" className="input input-bordered input-xs w-14" value={edit.female} onChange={e => setEdit({ ...edit, female: e.target.value })} /></td>
                        <td><input className="input input-bordered input-xs w-14" value={edit.recordedBy} onChange={e => setEdit({ ...edit, recordedBy: e.target.value })} /></td>
                        <td><input className="input input-bordered input-xs w-24" value={edit.notes} onChange={e => setEdit({ ...edit, notes: e.target.value })} /></td>
                        <td className="whitespace-nowrap">
                          <button className="btn btn-ghost btn-xs text-green-600" disabled={saving} onClick={saveEdit}><Save size={12} /></button>
                          <button className="btn btn-ghost btn-xs" onClick={() => setEditId(null)}><X size={12} /></button>
                        </td>
                      </tr>
                    ) : (
                      <tr key={v.id} className="text-[11px]">
                        <td className="font-medium">{v.week_date}</td>
                        <td className="text-center font-bold text-teal-700">{v.total}</td>
                        <td className="text-center">{v.new_visitors}</td>
                        <td className="text-center">{Math.max(0, v.total - v.new_visitors)}</td>
                        <td className="text-center">{v.male}</td>
                        <td className="text-center">{v.female}</td>
                        <td>{v.recorded_by}</td>
                        <td className="max-w-[140px] truncate">{v.notes}</td>
                        <td className="whitespace-nowrap">
                          <button className="btn btn-ghost btn-xs" title="Edit" onClick={() => startEdit(v)}><Pencil size={12} /></button>
                          {confirmDel === v.id ? (
                            <button className="btn btn-error btn-xs" onClick={async () => { await onDelete(v.id); setConfirmDel(null); }}>Sure?</button>
                          ) : (
                            <button className="btn btn-ghost btn-xs text-red-500" title="Delete" onClick={() => setConfirmDel(v.id)}><Trash2 size={12} /></button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {sorted.length > recent.length && <p className="text-[10px] text-base-content/50 mt-1">Showing latest {recent.length} weeks — see Reports → 👥 Visitors for all.</p>}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
