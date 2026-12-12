import { useState } from 'react';
import Modal from './Modal.jsx';

export default function ProfileModal({ user, onSave, onClose }) {
  const [name, setName] = useState(user.name);
  const [allowance, setAllowance] = useState(user.monthlyAllowance || '');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    try {
      await onSave({ name, monthlyAllowance: Number(allowance) || 0 });
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Modal title="Your profile" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <label className="block">
          <span className="label">Name</span>
          <input className="input" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block">
          <span className="label">Monthly pocket money (₹)</span>
          <input className="input" type="number" min="0" step="0.01" value={allowance} onChange={(e) => setAllowance(e.target.value)} />
        </label>
        {error && <p className="error-text">{error}</p>}
        <button className="btn btn-primary w-full">Save</button>
      </form>
    </Modal>
  );
}
