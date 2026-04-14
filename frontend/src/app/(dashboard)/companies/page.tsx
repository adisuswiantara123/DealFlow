'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { Company, PaginatedResponse } from '@/types';
import { Search, Plus, Pencil, Trash2, Building2, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Company | null>(null);
  const [form, setForm] = useState({ name: '', industry: '', email: '', phone: '', address: '' });
  const [saving, setSaving] = useState(false);

  const loadCompanies = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await api.get<PaginatedResponse<Company>>('/companies', {
        params: { page, limit: 10, search: search || undefined },
      });
      setCompanies(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Gagal memuat data company');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => loadCompanies(1), 300);
    return () => clearTimeout(timer);
  }, [search, loadCompanies]);

  const openCreateModal = () => {
    setEditingCompany(null);
    setForm({ name: '', industry: '', email: '', phone: '', address: '' });
    setModalOpen(true);
  };

  const openEditModal = (company: Company) => {
    setEditingCompany(company);
    setForm({
      name: company.name,
      industry: company.industry || '',
      email: company.email || '',
      phone: company.phone || '',
      address: company.address || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Nama perusahaan wajib diisi');
      return;
    }
    setSaving(true);
    try {
      if (editingCompany) {
        await api.put(`/companies/${editingCompany.id}`, form);
        toast.success('Company berhasil diupdate');
      } else {
        await api.post('/companies', form);
        toast.success('Company berhasil dibuat');
      }
      setModalOpen(false);
      loadCompanies(pagination.page);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Gagal menyimpan company');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/companies/${deleteTarget.id}`);
      toast.success('Company berhasil dihapus');
      setDeleteTarget(null);
      loadCompanies(pagination.page);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Gagal menghapus company');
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
              placeholder="Cari perusahaan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={16} />
          Tambah Company
        </button>
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Industri</th>
                <th>Email</th>
                <th>Telepon</th>
                <th>Contacts</th>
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
              ) : companies.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <Building2 />
                      <h3>Tidak ada company</h3>
                      <p>Mulai dengan menambahkan company pertama</p>
                    </div>
                  </td>
                </tr>
              ) : (
                companies.map((company) => (
                  <tr key={company.id}>
                    <td className="cell-primary">{company.name}</td>
                    <td>{company.industry || '-'}</td>
                    <td>{company.email || '-'}</td>
                    <td>{company.phone || '-'}</td>
                    <td>{company._count?.contacts || 0}</td>
                    <td>{company._count?.deals || 0}</td>
                    <td>
                      <div className="table-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(company)} title="Edit">
                          <Pencil size={14} />
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => setDeleteTarget(company)} title="Hapus" style={{ color: 'var(--error)' }}>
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
              <button
                className="pagination-btn"
                disabled={pagination.page <= 1}
                onClick={() => loadCompanies(pagination.page - 1)}
              >
                ‹
              </button>
              {[...Array(pagination.totalPages)].map((_, i) => (
                <button
                  key={i + 1}
                  className={`pagination-btn ${pagination.page === i + 1 ? 'active' : ''}`}
                  onClick={() => loadCompanies(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                className="pagination-btn"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => loadCompanies(pagination.page + 1)}
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingCompany ? 'Edit Company' : 'Tambah Company'}</h2>
              <button className="modal-close" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Nama Perusahaan *</label>
                  <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="PT Contoh Indonesia" required />
                </div>
                <div className="form-group">
                  <label>Industri</label>
                  <input className="form-control" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="Technology, Finance, etc." />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input className="form-control" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="info@perusahaan.com" />
                </div>
                <div className="form-group">
                  <label>Telepon</label>
                  <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+62 21 xxxx xxxx" />
                </div>
                <div className="form-group mb-0">
                  <label>Alamat</label>
                  <input className="form-control" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Jl. Contoh No. 1, Jakarta" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan...' : editingCompany ? 'Update' : 'Simpan'}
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
              <div className="confirm-icon">
                <Trash2 size={24} />
              </div>
              <h3>Hapus Company?</h3>
              <p>Yakin ingin menghapus <strong>{deleteTarget.name}</strong>? Semua contacts dan deals terkait juga akan dihapus.</p>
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
