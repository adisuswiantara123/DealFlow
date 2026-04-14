/**
 * DealFlow - CRM & Sales Pipeline Management
 * Developed by Adi Suswiantara
 * 
 * "Code with heart, build with logic."
 */

'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { Contact, PaginatedResponse } from '@/types';
import { Search, Plus, Pencil, Trash2, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactsPage() {
  // State buat nyimpen data kontak ama pagination
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  
  // State buat urusan modal & form
  const [modalOpen, setModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null);
  const [companies, setCompanies] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({ name: '', email: '', position: '', phone: '', companyId: '' });
  const [saving, setSaving] = useState(false);

  // Fungsi buat narik data kontak dari backend
  const loadContacts = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await api.get<PaginatedResponse<Contact>>('/contacts', {
        params: { page, limit: 10, search: search || undefined },
      });
      setContacts(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Gagal ambil data kontak nih');
    } finally {
      setLoading(false);
    }
  }, [search]);

  // Fungsi buat ambil semua perusahaan (buat dropdown di form)
  const loadCompanies = async () => {
    try {
      const res = await api.get('/companies/all');
      setCompanies(res.data);
    } catch {}
  };

  // Ambil list perusahaan pas pertama kali buka halaman
  useEffect(() => {
    loadCompanies();
  }, []);

  // Update list kontak pas search bar diketik
  useEffect(() => {
    const timer = setTimeout(() => loadContacts(1), 300);
    return () => clearTimeout(timer);
  }, [search, loadContacts]);

  // Buka modal buat nambah kontak baru
  const openCreateModal = () => {
    setEditingContact(null);
    setForm({ name: '', email: '', position: '', phone: '', companyId: '' });
    setModalOpen(true);
  };

  // Buka modal buat edit kontak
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

  // Handler pas form disubmit (simpan/update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.companyId) {
      toast.error('Nama ama perusahaannya wajib diisi dong');
      return;
    }
    setSaving(true);
    try {
      if (editingContact) {
        await api.put(`/contacts/${editingContact.id}`, form);
        toast.success('Kontak berhasil diperbarui');
      } else {
        await api.post('/contacts', form);
        toast.success('Kontak baru berhasil ditambah');
      }
      setModalOpen(false);
      loadContacts(pagination.page);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Waduh, gagal simpan kontak');
    } finally {
      setSaving(false);
    }
  };

  // Handler buat hapus kontak
  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/contacts/${deleteTarget.id}`);
      toast.success('Kontak udah dibuang');
      setDeleteTarget(null);
      loadContacts(pagination.page);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Gagal hapus kontak');
    }
  };

  return (
    <div>
      {/* Bagian Atas: Search & Tombol Tambah */}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-input-wrapper">
            <Search />
            <input
              className="search-input"
              placeholder="Cari nama kontak..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={16} />
          Tambah Kontak
        </button>
      </div>

      {/* Tabel Utama Konten */}
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama Lengkap</th>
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
                // Skeleton loading biar kerasa cepet
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(7)].map((_, j) => (
                      <td key={j}><div className="skeleton skeleton-text" style={{ width: '80%' }}></div></td>
                    ))}
                  </tr>
                ))
              ) : contacts.length === 0 ? (
                // Tampilan kalo gak ada data
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <Users />
                      <h3>Belum ada kontak</h3>
                      <p>Mulai tambahkan kontak person dari client Anda di sini</p>
                    </div>
                  </td>
                </tr>
              ) : (
                // Render list kontak
                contacts.map((contact) => (
                  <tr key={contact.id}>
                    <td className="cell-primary">{contact.name}</td>
                    <td>{contact.email || '-'}</td>
                    <td>{contact.position || '-'}</td>
                    <td>{contact.phone || '-'}</td>
                    <td>{contact.company?.name || '-'}</td>
                    <td style={{ textAlign: 'center' }}>{contact._count?.deals || 0}</td>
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

        {/* Kontrol Halaman (Pagination) */}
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

      {/* Modal buat Tambah/Edit */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingContact ? 'Edit Data Kontak' : 'Tambah Kontak Baru'}</h2>
              <button className="modal-close" onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Nama Lengkap *</label>
                  <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Contoh: Budi Santoso" required />
                </div>
                <div className="form-group">
                  <label>Perusahaan *</label>
                  <select className="form-control" value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })} required>
                    <option value="">-- Pilih Perusahaan --</option>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Jabatan / Posisi</label>
                  <input className="form-control" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} placeholder="CEO, Manager, Project lead, dll." />
                </div>
                <div className="form-group">
                  <label>Alamat Email</label>
                  <input className="form-control" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="budi@perusahaan.com" />
                </div>
                <div className="form-group mb-0">
                  <label>Nomor Telepon / WhatsApp</label>
                  <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0812-xxxx-xxxx" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Lagi nyimpen...' : editingContact ? 'Simpan Perubahan' : 'Tambah Kontak'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal confirm-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-body">
              <div className="confirm-icon"><Trash2 size={24} /></div>
              <h3>Hapus kontak ini?</h3>
              <p>Yakin mau menghapus <strong>{deleteTarget.name}</strong> dari daftar?</p>
              <div className="confirm-actions">
                <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Mikir Dulu</button>
                <button className="btn btn-danger" onClick={handleDelete}>Ya, Hapus</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

