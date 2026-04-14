export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'USER';
  createdAt?: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    contacts: number;
    deals: number;
  };
  contacts?: Contact[];
  deals?: Deal[];
}

export interface Contact {
  id: string;
  name: string;
  email: string | null;
  position: string | null;
  phone: string | null;
  companyId: string;
  company?: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
  _count?: {
    deals: number;
  };
}

export type DealStatus = 'LEAD' | 'CONTACTED' | 'NEGOTIATION' | 'WON' | 'LOST';

export interface Deal {
  id: string;
  title: string;
  amount: number;
  status: DealStatus;
  closingDate: string | null;
  companyId: string;
  contactId: string | null;
  company?: { id: string; name: string };
  contact?: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface DashboardSummary {
  totalDeals: number;
  totalCompanies: number;
  totalContacts: number;
  totalAmount: number;
  statusSummary: {
    status: DealStatus;
    count: number;
    totalAmount: number;
  }[];
}

export interface PipelineData {
  LEAD: Deal[];
  CONTACTED: Deal[];
  NEGOTIATION: Deal[];
  WON: Deal[];
  LOST: Deal[];
}
