import { useRef, useState } from 'react';
import { LuCamera, LuUpload } from 'react-icons/lu';
import { api } from '../api/client.js';
import { readReceipt } from '../lib/ocr.js';
import { CATEGORIES } from '../utils/categories.js';
import { todayLocal } from '../utils/format.js';
import { parseReceipt } from '../utils/receiptParser.js';
import Modal from './Modal.jsx';

export default function ExpenseFormModal({ expense, onSave, onClose }) {
  const [form, setForm] = useState(() => ({
    amount: expense?.amount ?? '',
    title: expense?.title ?? '',
    category: expense?.category ?? 'Food',
    date: expense?.date ?? todayLocal(),
    notes: expense?.notes ?? '',
  }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [scan, setScan] = useState(null); // { status, progress, text }
  const [useAI, setUseAI] = useState(true);
  const camera = useRef(null);
  const upload = useRef(null);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const scanning = scan?.status === 'reading';

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ''; // lets the same file be picked again
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) return setError('Choose an image under 10 MB.');
    setError('');
    setScan({ status: 'reading', progress: 0 });
    try {
      const text = await readReceipt(file, (progress) => setScan({ status: 'reading', progress }));
      let found = parseReceipt(text);
      if (useAI && text.trim().length >= 5) {
        try {
          const { receipt } = await api.parseReceipt(text.slice(0, 5000));
          // Keep the local value wherever the AI found nothing.
          found = Object.fromEntries(Object.entries(found).map(([k, v]) => [k, receipt[k] || v]));
        } catch {
          // AI is optional: the local result is still usable.
        }
      }
      setForm((f) => ({
        ...f,
        title: found.merchant || f.title,
        amount: found.amount || f.amount,
        date: found.date && found.date <= todayLocal() ? found.date : f.date,
        category: found.category,
      }));
      setScan({ status: 'done', text });
    } catch {
      setScan(null);
      setError('Could not read that image. Try a sharper, well-lit photo.');
    }
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSave({ ...form, amount: Number(form.amount) }, expense?._id);
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title={expense ? 'Edit expense' : 'Add expense'} onClose={onClose}>
      {!expense && (
        <div className="mb-4 rounded-xl border border-dashed border-slate-300 p-3 dark:border-slate-700">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn" disabled={scanning} onClick={() => camera.current.click()}>
              <LuCamera /> Take photo
            </button>
            <button type="button" className="btn" disabled={scanning} onClick={() => upload.current.click()}>
              <LuUpload /> Upload receipt
            </button>
          </div>
          <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={handleFile} />
          <input ref={upload} type="file" accept="image/*" hidden onChange={handleFile} />
          <label className="muted mt-2 flex items-start gap-2 !text-xs">
            <input type="checkbox" checked={useAI} onChange={(e) => setUseAI(e.target.checked)} />
            Improve with AI (sends the receipt's text, not the photo, to Google Gemini)
          </label>
          {scanning && <p className="muted mt-2" role="status">Reading receipt… {scan.progress}%</p>}
          {scan?.status === 'done' && (
            <div className="mt-2" role="status">
              <p className="text-sm text-amber-700 dark:text-amber-300">Filled from your receipt. Check the amount and date before saving.</p>
              <details className="muted !text-xs">
                <summary>Text that was read</summary>
                <pre className="mt-1 max-h-32 overflow-auto whitespace-pre-wrap">{scan.text}</pre>
              </details>
            </div>
          )}
        </div>
      )}

      <form onSubmit={submit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className="label">Amount (₹)</span>
            <input className="input" type="number" min="0.01" step="0.01" required value={form.amount} onChange={set('amount')} />
          </label>
          <label>
            <span className="label">Date</span>
            <input className="input" type="date" required max={todayLocal()} value={form.date} onChange={set('date')} />
          </label>
        </div>
        <label className="block">
          <span className="label">Title</span>
          <input className="input" required maxLength={100} placeholder="Lunch at canteen" value={form.title} onChange={set('title')} />
        </label>
        <label className="block">
          <span className="label">Category</span>
          <select className="input" value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Notes (optional)</span>
          <textarea className="input" rows={2} maxLength={500} value={form.notes} onChange={set('notes')} />
        </label>
        {error && <p className="error-text" role="alert">{error}</p>}
        <button className="btn btn-primary w-full" disabled={busy || scanning}>
          {busy ? 'Saving…' : 'Save expense'}
        </button>
      </form>
    </Modal>
  );
}
