/**
 * DealFlow - CRM & Sales Pipeline Management
 * Developed by Adi Suswiantara
 * 
 * "Code with heart, build with logic."
 */

'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { Deal, DealStatus, PaginatedResponse } from '@/types';
import { formatCurrency, formatDate, getStatusLabel, getStatusBadgeClass, formatNumberWithDots, parseDotsToNumber } from '@/lib/utils';
import { Search, Plus, Pencil, Trash2, HandshakeIcon, X } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUSES: (DealStatus | 'ALL')[] = ['ALL', 'LEAD', 'CONTACTED', 'NEGOTIATION', 'WON', 'LOST'];

export default function DealsPage() {
  // State buat nampung data deals sama info pendukung lainnya
  const [deals, setDeals] = useState<Deal[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<DealStatus | 'ALL'>('ALL');
  const [loading, setLoading] = useState(true);
  
  // State buat ngatur modal dan form
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Deal | null>(null);
  const [companies, setCompanies] = useState<{ id: string; name: string }[]>([]);
  const [contacts, setContacts] = useState<{ id: string; name: string; position: string | null }[]>([]);
  const [form, setForm] = useState({
    title: '', amount: '', status: 'LEAD' as DealStatus, closingDate: '', companyId: '', contactId: '',
  });
  const [saving, setSaving] = useState(false);

  // Fungsi buat narik data deals dari API
  const loadDeals = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params: any = { page, limit: 10 };
      if (search) params.search = search;
      if (statusFilter !== 'ALL') params.status = statusFilter;
      
      const res = await api.get<PaginatedResponse<Deal>>('/deals', { params });
      setDeals(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Waduh, gagal ambil data deals nih');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  // Ambil daftar perusahaan buat dropdown
  const loadCompanies = async () => {
    try {
      const res = await api.get('/companies/all');
      setCompanies(res.data);
    } catch {}
  };

  // Ambil daftar kontak berdasarkan perusahaan yang dipilih
  const loadContacts = async (companyId: string) => {
    if (!companyId) { setContacts([]); return; }
    try {
      const res = await api.get(`/contacts/company/${companyId}`);
      setContacts(res.data);
    } catch {}
  };

  // Load data awal pas halaman dibuka
  useEffect(() => {
    loadCompanies();
  }, []);

  // Update data kalo ada perubahan di filter atau search (pake debounce tipis-tipis)
  useEffect(() => {
    const timer = setTimeout(() => loadDeals(1), 300);
    return () => clearTimeout(timer);
  }, [search, statusFilter, loadDeals]);

  // Buka modal buat bikin deal baru
  const openCreateModal = () => {
    setEditingDeal(null);
    setForm({ title: '', amount: '', status: 'LEAD', closingDate: '', companyId: '', contactId: '' });
    setContacts([]);
    setModalOpen(true);
  };

  // Buka modal buat edit deal yang udah ada
  const openEditModal = (deal: Deal) => {
    setEditingDeal(deal);
    setForm({
      title: deal.title,
      amount: formatNumberWithDots(deal.amount.toString()),
      status: deal.status,
      closingDate: deal.closingDate ? deal.closingDate.split('T')[0] : '',
      companyId: deal.companyId,
      contactId: deal.contactId || '',
    });
    loadContacts(deal.companyId);
    setModalOpen(true);
  };

  // Kalo perusahaan diganti, list kontak juga harus nyesuain
  const handleCompanyChange = (companyId: string) => {
    setForm({ ...form, companyId, contactId: '' });
    loadContacts(companyId);
  };

  // Handler pas form disubmit (simpan atau update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.companyId) {
      toast.error('Nama deal sama perusahaan jangan dikosongin ya');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        amount: parseFloat(parseDotsToNumber(form.amount)) || 0,
        closingDate: form.closingDate || undefined,
        contactId: form.contactId || undefined,
      };
      
      if (editingDeal) {
        await api.put(`/deals/${editingDeal.id}`, payload);
        toast.success('Deal udah diupdate, mantap');
      } else {
        await api.post('/deals', payload);
        toast.success('Deal baru berhasil dibuat');
      }
      setModalOpen(false);
      loadDeals(pagination.page);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Gagal nyimpen data nih');
    } finally {
      setSaving(false);
    }
  };

  // Handler buat hapus deal
  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/deals/${deleteTarget.id}`);
      toast.success('Deal berhasil dihapus');
      setDeleteTarget(null);
      loadDeals(pagination.page);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Gagal hapus deal');
    }
  };

  return (
    <div>
      {/* Bagian atas: Search sama Filter */}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-input-wrapper">
            <Search />
            <input className="search-input" placeholder="Cari deal..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="filter-tabs">
            {STATUSES.map((s) => (
              <button
                key={s}
                className={`filter-tab ${statusFilter === s ? 'active' : ''}`}
                onClick={() => setStatusFilter(s)}
              >
                {s === 'ALL' ? 'Semua' : getStatusLabel(s)}
              </button>
            ))}
          </div>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={16} />
          Tambah Deal
        </button>
      </div>

      {/* Tabel Utama */}
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama Deal</th>
                <th>Perusahaan</th>
                <th>Kontak</th>
                <th>Nilai</th>
                <th>Status</th>
                <th>Closing</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                // Tampilan loading (skeleton) pas lagi narik data
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(7)].map((_, j) => (
                      <td key={j}><div className="skeleton skeleton-text" style={{ width: '80%' }}></div></td>
                    ))}
                  </tr>
                ))
              ) : deals.length === 0 ? (
                // Kalo datanya kosong, tampilkan info ini
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <HandshakeIcon />
                      <h3>Wah, belum ada deal nih</h3>
                      <p>Yuk mulai tambah deal pertama kamu sekarang</p>
                    </div>
                  </td>
                </tr>
              ) : (
                // Mapping data deals ke dalem tabel
                deals.map((deal) => (
                  <tr key={deal.id}>
                    <td className="cell-primary">{deal.title}</td>
                    <td>{deal.company?.name || '-'}</td>
                    <td>{deal.contact?.name || '-'}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(deal.amount)}</td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(deal.status)}`}>
                        <span className="badge-dot"></span>
                        {getStatusLabel(deal.status)}
                      </span>
                    </td>
                    <td className="cell-secondary">{formatDate(deal.closingDate)}</td>
                    <td>
                      <div className="table-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(deal)} title="Edit">
                          <Pencil size={14} />
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => setDeleteTarget(deal)} title="Hapus" style={{ color: 'var(--error)' }}>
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

        {/* Navigasi Halaman (Pagination) */}
        {pagination.totalPages > 1 && (
          <div className="pagination" style={{ padding: '16px 24px' }}>
            <div className="pagination-info">
              Menampilkan {(pagination.page - 1) * pagination.limit + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)} dari {pagination.total}
            </div>
            <div className="pagination-controls">
              <button className="pagination-btn" disabled={pagination.page <= 1} onClick={() => loadDeals(pagination.page - 1)}>‹</button>
              {[...Array(pagination.totalPages)].map((_, i) => (
                <button key={i + 1} className={`pagination-btn ${pagination.page === i + 1 ? 'active' : ''}`} onClick={() => loadDeals(i + 1)}>{i + 1}</button>
              ))}
              <button className="pagination-btn" disabled={pagination.page >= pagination.totalPages} onClick={() => loadDeals(pagination.page + 1)}>›</button>
            </div>
          </div>
        )}
      </div>

      {/* Modal buat Tambah/Edit Deal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingDeal ? 'Edit Deal' : 'Tambah Deal'}</h2>
              <button className="modal-close" onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Nama Deal *</label>
                  <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Contoh: Implementasi Software ERP" required />
                </div>
                <div className="form-group">
                  <label>Perusahaan *</label>
                  <select className="form-control" value={form.companyId} onChange={(e) => handleCompanyChange(e.target.value)} required>
                    <option value="">Pilih perusahaan</option>
                    {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Kontak Utama</label>
                  <select className="form-control" value={form.contactId} onChange={(e) => setForm({ ...form, contactId: e.target.value })}>
                    <option value="">Pilih kontak (opsional)</option>
                    {contacts.map((c) => <option key={c.id} value={c.id}>{c.name}{c.position ? ` - ${c.position}` : ''}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Nilai Deal (Rp)</label>
                  <input 
                    className="form-control" 
                    type="text" 
                    value={form.amount} 
                    onChange={(e) => setForm({ ...form, amount: formatNumberWithDots(e.target.value) })} 
                    placeholder="Contoh: 100.000.000" 
                  />
                </div>
                <div className="form-group">
                  <label>Status Sekarang</label>
                  <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as DealStatus })}>
                    <option value="LEAD">Lead</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="NEGOTIATION">Negotiation</option>
                    <option value="WON">Won</option>
                    <option value="LOST">Lost</option>
                  </select>
                </div>
                <div className="form-group mb-0">
                  <label>Target Tanggal Closing</label>
                  <input className="form-control" type="date" value={form.closingDate} onChange={(e) => setForm({ ...form, closingDate: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Lagi nyimpen...' : editingDeal ? 'Simpan' : 'Buat Deal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Konfirmasi Hapus Deal */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal confirm-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-body">
              <div className="confirm-icon"><Trash2 size={24} /></div>
              <h3>Hapus deal ini?</h3>
              <p>Kamu yakin mau menghapus <strong>{deleteTarget.title}</strong>? Data yang dihapus gak bisa balik lagi lho.</p>
              <div className="confirm-actions">
                <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Batal</button>
                <button className="btn btn-danger" onClick={handleDelete}>Hapus Sekarang</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

