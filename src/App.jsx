import { useState, useEffect } from 'react';
import { db } from './firebase';
import {
  collection, addDoc, getDocs, updateDoc, deleteDoc, doc, onSnapshot, serverTimestamp, query, orderBy
} from 'firebase/firestore';
import './App.css';

const COLLECTION = 'itens';

export default function App() {
  const [items, setItems]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [form, setForm]         = useState({ nome: '', email: '', info: '' });
  const [editId, setEditId]     = useState(null);
  const [toast, setToast]       = useState('');

  // Real-time listener
  useEffect(() => {
    const q = query(collection(db, COLLECTION), orderBy('criadoEm', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setItems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.nome.trim()) return;
    if (editId) {
      await updateDoc(doc(db, COLLECTION, editId), { ...form });
      showToast('✓ Atualizado!');
      setEditId(null);
    } else {
      await addDoc(collection(db, COLLECTION), { ...form, criadoEm: serverTimestamp() });
      showToast('✓ Adicionado!');
    }
    setForm({ nome: '', email: '', info: '' });
  };

  const handleEdit = (item) => {
    setForm({ nome: item.nome, email: item.email, info: item.info });
    setEditId(item.id);
  };

  const handleDelete = async (id) => {
    await deleteDoc(doc(db, COLLECTION, id));
    showToast('✓ Removido!');
    if (editId === id) { setEditId(null); setForm({ nome: '', email: '', info: '' }); }
  };

  const handleCancel = () => {
    setEditId(null);
    setForm({ nome: '', email: '', info: '' });
  };

  return (
    <div className="app">
      {/* HEADER */}
      <div className="header">
        <p className="header-tag">Firebase CRUD</p>
        <h1>CRUD<span>.</span>APP</h1>
        <p className="header-authors">Pedro Augusto &amp; Raul Galdino</p>
      </div>

      {/* FORM */}
      <div className="form-card">
        <p className="form-title">{editId ? '— Editando item' : '— Novo item'}</p>
        <div className="form-grid">
          <div className="field">
            <label>Nome *</label>
            <input name="nome" value={form.nome} onChange={handleChange} placeholder="Nome completo" />
          </div>
          <div className="field">
            <label>Email</label>
            <input name="email" value={form.email} onChange={handleChange} placeholder="email@exemplo.com" />
          </div>
          <div className="field full">
            <label>Informação extra</label>
            <input name="info" value={form.info} onChange={handleChange} placeholder="Qualquer dado adicional..." />
          </div>
        </div>
        <div className="form-actions">
          <button className="btn btn-primary" onClick={handleSubmit}>
            {editId ? 'Salvar alterações' : 'Adicionar'}
          </button>
          {editId && (
            <button className="btn btn-ghost" onClick={handleCancel}>Cancelar</button>
          )}
        </div>
      </div>

      {/* LIST */}
      <div className="list-header">
        <span className="list-title">Registros</span>
        <span className="count-badge">{items.length}</span>
      </div>

      {loading ? (
        <div className="loading">carregando...</div>
      ) : items.length === 0 ? (
        <div className="empty">Nenhum item ainda. Adicione o primeiro acima ↑</div>
      ) : (
        items.map((item, i) => (
          <div key={item.id} className={`item-card ${editId === item.id ? 'editing' : ''}`}>
            <span className="item-index">{String(i + 1).padStart(2, '0')}</span>
            <div className="item-info">
              <p className="item-name">{item.nome}</p>
              <p className="item-detail">{item.email || '—'} {item.info ? `· ${item.info}` : ''}</p>
            </div>
            <div className="item-actions">
              <button className="icon-btn" onClick={() => handleEdit(item)} title="Editar">✎</button>
              <button className="icon-btn danger" onClick={() => handleDelete(item.id)} title="Deletar">✕</button>
            </div>
          </div>
        ))
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
} 