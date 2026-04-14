'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { DashboardSummary, Deal } from '@/types';
import { formatCurrency, getStatusLabel, getStatusBadgeClass } from '@/lib/utils';
import {
  HandshakeIcon,
  Building2,
  Users,
  DollarSign,
  TrendingUp,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [recentDeals, setRecentDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [summaryRes, dealsRes] = await Promise.all([
        api.get('/deals/summary'),
        api.get('/deals?limit=5'),
      ]);
      setSummary(summaryRes.data);
      setRecentDeals(dealsRes.data.data);
    } catch (error) {
      toast.error('Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div>
        <div className="stats-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton skeleton-card" style={{ height: 120 }}></div>
          ))}
        </div>
        <div className="skeleton skeleton-card" style={{ height: 300 }}></div>
      </div>
    );
  }

  return (
    <div>
      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="stat-icon primary">
            <HandshakeIcon size={24} />
          </div>
          <div className="stat-info">
            <div className="stat-label">Total Deals</div>
            <div className="stat-value">{summary?.totalDeals || 0}</div>
          </div>
        </div>

        <div className="stat-card info">
          <div className="stat-icon info">
            <Building2 size={24} />
          </div>
          <div className="stat-info">
            <div className="stat-label">Total Companies</div>
            <div className="stat-value">{summary?.totalCompanies || 0}</div>
          </div>
        </div>

        <div className="stat-card warning">
          <div className="stat-icon warning">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <div className="stat-label">Total Contacts</div>
            <div className="stat-value">{summary?.totalContacts || 0}</div>
          </div>
        </div>

        <div className="stat-card success">
          <div className="stat-icon success">
            <DollarSign size={24} />
          </div>
          <div className="stat-info">
            <div className="stat-label">Total Deal Value</div>
            <div className="stat-value currency">
              {formatCurrency(summary?.totalAmount || 0)}
            </div>
          </div>
        </div>
      </div>

      {/* Pipeline Summary */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrendingUp size={18} />
            Pipeline Summary
          </h3>
        </div>
        <div className="card-body">
          <div className="pipeline-summary">
            {summary?.statusSummary.map((item) => (
              <div key={item.status} className="pipeline-summary-item">
                <span className={`badge ${getStatusBadgeClass(item.status)}`} style={{ marginBottom: 8 }}>
                  <span className="badge-dot"></span>
                  {getStatusLabel(item.status)}
                </span>
                <div className="pipeline-summary-value">{item.count}</div>
                <div style={{ fontSize: 12, color: 'var(--slate-500)', marginTop: 4 }}>
                  {formatCurrency(item.totalAmount)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Deals */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Deals</h3>
        </div>
        <div className="card-body recent-deals">
          {recentDeals.length === 0 ? (
            <div className="empty-state">
              <HandshakeIcon />
              <h3>Belum ada deal</h3>
              <p>Deal yang dibuat akan muncul di sini</p>
            </div>
          ) : (
            recentDeals.map((deal) => (
              <div key={deal.id} className="deal-row">
                <div className="deal-row-info">
                  <span className="deal-row-title">{deal.title}</span>
                  <span className="deal-row-company">{deal.company?.name}</span>
                </div>
                <div className="deal-row-right">
                  <span className="deal-row-amount">{formatCurrency(deal.amount)}</span>
                  <span className={`badge ${getStatusBadgeClass(deal.status)}`}>
                    <span className="badge-dot"></span>
                    {getStatusLabel(deal.status)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
