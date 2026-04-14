'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { Contact, PaginatedResponse } from '@/types';
import { Search, Plus, Pencil, Trash2, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null);
  const [companies, setCompanies] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({ name: '', email: '', position: '', phone: '', companyId: '' });
  const [saving, setSaving] = useState(false);

  const loadContacts = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await api.get<PaginatedResponse<Contact>>('/contacts', {
        params: { page, limit: 10, search: search || undefined },
      });
      setContacts(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Gagal memuat data contact');
    } finally {
      setLoading(false);
    }
  }, [search]);

  const loadCompanies = async () => {
    try {
      const res = await api.get('/companies/all');
      setCompanies(res.data);
    } catch {}
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadContacts(1), 300);
    return () => clearTimeout(timer);
  }, [search, loadContacts]);

  const openCreateModal = () => {
    setEditingContact(null);
    setForm({ name: '', email: '', position: '', phone: '', companyId: '' });
    setModalOpen(true);
  };

  const openEditModal = (contact: Contact) => {
    setEditingContact(contact);
    setForm({
      name: contact.name,
      email: contact.email || '',
      position: contact.position || '',
      phone: contact.phone || '',
      companyId: contact.companyId,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.companyId) {
      toast.error('Nama dan perusahaan wajib diisi');
      return;
    }
    setSaving(true);
    try {
      if (editingContact) {
        await api.put(`/contacts/${editingContact.id}`, form);
        toast.success('Contact berhasil diupdate');
      } else {
        await api.post('/contacts', form);
        toast.success('Contact berhasil dibuat');
      }
      setModalOpen(false);
      loadContacts(pagination.page);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Gagal menyimpan contact');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/contacts/${deleteTarget.id}`);
      toast.success('Contact berhasil dihapus');
      setDeleteTarget(null);
      loadContacts(pagination.page);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Gagal menghapus contact');
    }
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-input-wrapper">
            <Search />
            <input
              className="search-input"
              placeholder="Cari kontak..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={16} />
          Tambah Contact
        </button>
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Email</th>
                <th>Jabatan</th>
                <th>Telepon</th>
                <th>Perusahaan</th>
                <th>Deals</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(7)].map((_, j) => (
                      <td key={j}><div className="skeleton skeleton-text" style={{ width: '80%' }}></div></td>
                    ))}
                  </tr>
                ))
              ) : contacts.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <Users />
                      <h3>Tidak ada contact</h3>
                      <p>Mulai dengan menambahkan contact pertama</p>
                    </div>
                  </td>
                </tr>
              ) : (
                contacts.map((contact) => (
                  <tr key={contact.id}>
                    <td className="cell-primary">{contact.name}</td>
                    <td>{contact.email || '-'}</td>
                    <td>{contact.position || '-'}</td>
                    <td>{contact.phone || '-'}</td>
                    <td>{contact.company?.name || '-'}</td>
                    <td>{contact._count?.deals || 0}</td>
                    <td>
                      <div className="table-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(contact)} title="Edit">
                          <Pencil size={14} />
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => setDeleteTarget(contact)} title="Hapus" style={{ color: 'var(--error)' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="pagination" style={{ padding: '16px 24px' }}>
            <div className="pagination-info">
              Menampilkan {(pagination.page - 1) * pagination.limit + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)} dari {pagination.total}
            </div>
            <div className="pagination-controls">
              <button className="pagination-btn" disabled={pagination.page <= 1} onClick={() => loadContacts(pagination.page - 1)}>‹</button>
              {[...Array(pagination.totalPages)].map((_, i) => (
                <button key={i + 1} className={`pagination-btn ${pagination.page === i + 1 ? 'active' : ''}`} onClick={() => loadContacts(i + 1)}>{i + 1}</button>
              ))}
              <button className="pagination-btn" disabled={pagination.page >= pagination.totalPages} onClick={() => loadContacts(pagination.page + 1)}>›</button>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingContact ? 'Edit Contact' : 'Tambah Contact'}</h2>
              <button className="modal-close" onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Nama *</label>
                  <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama lengkap" required />
                </div>
                <div className="form-group">
                  <label>Perusahaan *</label>
                  <select className="form-control" value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })} required>
                    <option value="">Pilih perusahaan</option>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Jabatan</label>
                  <input className="form-control" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} placeholder="CEO, Manager, dll." />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input className="form-control" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@contoh.com" />
                </div>
                <div className="form-group mb-0">
                  <label>Telepon</label>
                  <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+62 812 xxxx xxxx" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan...' : editingContact ? 'Update' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal confirm-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-body">
              <div className="confirm-icon"><Trash2 size={24} /></div>
              <h3>Hapus Contact?</h3>
              <p>Yakin ingin menghapus <strong>{deleteTarget.name}</strong>?</p>
              <div className="confirm-actions">
                <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Batal</button>
                <button className="btn btn-danger" onClick={handleDelete}>Hapus</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
