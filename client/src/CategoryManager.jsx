import { useState } from 'react';
import { api } from './api';

export default function CategoryManager({ categories, onChanged, onError, onNotice }) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  async function add(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      await api.createCategory(newName);
      setNewName('');
      onNotice('Category added.');
      onChanged();
    } catch (err) {
      onError(err.message);
    }
  }

  async function saveEdit(id) {
    try {
      await api.updateCategory(id, editName);
      setEditingId(null);
      onNotice('Category renamed.');
      onChanged();
    } catch (err) {
      onError(err.message);
    }
  }

  async function remove(c) {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try {
      await api.deleteCategory(c._id);
      onNotice('Category deleted.');
      onChanged();
    } catch (err) {
      onError(err.message);
    }
  }

  return (
    <section className="cat-panel">
      <form className="toolbar" onSubmit={add}>
        <label className="field grow">
          <span>New category</span>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Tires" />
        </label>
        <button className="btn primary" type="submit">Add category</button>
      </form>

      {categories.length === 0 ? (
        <p className="hint">No categories yet. Add one above, such as Mountain Bikes or Helmets.</p>
      ) : (
        <ul className="cat-list">
          {categories.map((c) => (
            <li key={c._id}>
              {editingId === c._id ? (
                <>
                  <input
                    aria-label="Category name"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    autoFocus
                  />
                  <span className="actions">
                    <button className="btn small primary" onClick={() => saveEdit(c._id)}>Save</button>
                    <button className="btn small" onClick={() => setEditingId(null)}>Cancel</button>
                  </span>
                </>
              ) : (
                <>
                  <span className="pname">{c.name}</span>
                  <span className="actions">
                    <button className="btn small" onClick={() => { setEditingId(c._id); setEditName(c.name); }}>Rename</button>
                    <button className="btn small danger" onClick={() => remove(c)}>Delete</button>
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
