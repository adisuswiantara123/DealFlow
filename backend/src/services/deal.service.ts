/**
 * DealFlow - CRM & Sales Pipeline Management
 * Developed by Adi Suswiantara
 * 
 * "Code with heart, build with logic."
 */

import { PrismaClient, DealStatus } from '@prisma/client';

const prisma = new PrismaClient();

export class DealService {
  // Ambil semua daftar deal, bisa dipagination sama difilter status/search
  async findAll(page: number = 1, limit: number = 10, status?: DealStatus, search?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};

    // Kalo user milih status tertentu, kita filter di sini
    if (status) {
      where.status = status;
    }

    // Buat nyari nama deal yang mirip-mirip
    if (search) {
      where.title = { contains: search, mode: 'insensitive' };
    }

    // Jalanin query barengan biar cepet
    const [data, total] = await Promise.all([
      prisma.deal.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }, // Yang terbaru taruh atas
        include: {
          company: { select: { id: true, name: true } },
          contact: { select: { id: true, name: true } },
        },
      }),
      prisma.deal.count({ where }),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Cari satu deal lewat ID
  async findById(id: string) {
    const deal = await prisma.deal.findUnique({
      where: { id },
      include: {
        company: true,
        contact: true,
      },
    });

    // Kalo gak ketemu, kasih tau aja
    if (!deal) throw new Error('Deal not found');
    return deal;
  }

  // Buat bikin deal baru
  async create(data: {
    title: string;
    amount?: number;
    status?: DealStatus;
    closingDate?: string;
    companyId: string;
    contactId?: string;
  }) {
    // Cek dulu perusahaannya beneran ada apa gak
    const company = await prisma.company.findUnique({ where: { id: data.companyId } });
    if (!company) throw new Error('Company not found');

    // Kalo ada kontak, cek juga sekalian
    if (data.contactId) {
      const contact = await prisma.contact.findUnique({ where: { id: data.contactId } });
      if (!contact) throw new Error('Contact not found');
    }

    return prisma.deal.create({
      data: {
        title: data.title,
        amount: data.amount || 0,
        status: data.status || 'LEAD',
        closingDate: data.closingDate ? new Date(data.closingDate) : null,
        companyId: data.companyId,
        contactId: data.contactId || null,
      },
      include: {
        company: { select: { id: true, name: true } },
        contact: { select: { id: true, name: true } },
      },
    });
  }

  // Update data deal yang sudah ada
  async update(
    id: string,
    data: {
      title?: string;
      amount?: number;
      status?: DealStatus;
      closingDate?: string;
      companyId?: string;
      contactId?: string;
    }
  ) {
    const deal = await prisma.deal.findUnique({ where: { id } });
    if (!deal) throw new Error('Deal not found');

    const updateData: any = { ...data };
    // Convert string tanggal ke Date object
    if (data.closingDate) {
      updateData.closingDate = new Date(data.closingDate);
    }

    return prisma.deal.update({
      where: { id },
      data: updateData,
      include: {
        company: { select: { id: true, name: true } },
        contact: { select: { id: true, name: true } },
      },
    });
  }

  // Khusus buat ganti status doang (biasanya dari kanban)
  async updateStatus(id: string, status: DealStatus) {
    const deal = await prisma.deal.findUnique({ where: { id } });
    if (!deal) throw new Error('Deal not found');

    return prisma.deal.update({
      where: { id },
      data: { status },
      include: {
        company: { select: { id: true, name: true } },
        contact: { select: { id: true, name: true } },
      },
    });
  }

  // Hapus deal, hati-hati ya
  async delete(id: string) {
    const deal = await prisma.deal.findUnique({ where: { id } });
    if (!deal) throw new Error('Deal not found');

    return prisma.deal.delete({ where: { id } });
  }

  // Ambil data buat ditampilin di dashboard
  async getSummary() {
    const [totalDeals, totalCompanies, totalContacts, dealsByStatus, totalAmount] = await Promise.all([
      prisma.deal.count(),
      prisma.company.count(),
      prisma.contact.count(),
      prisma.deal.groupBy({
        by: ['status'],
        _count: { status: true },
        _sum: { amount: true },
      }),
      prisma.deal.aggregate({ _sum: { amount: true } }),
    ]);

    // Rapihin data status biar enak dibaca
    const statusSummary = Object.values(DealStatus).map(status => {
      const found = dealsByStatus.find(d => d.status === status);
      return {
        status,
        count: found?._count?.status || 0,
        totalAmount: found?._sum?.amount || 0,
      };
    });

    return {
      totalDeals,
      totalCompanies,
      totalContacts,
      totalAmount: totalAmount._sum.amount || 0,
      statusSummary,
    };
  }

  // Ambil data dikelompokin per status (buat Kanban pipeline)
  async getGroupedByStatus() {
    const deals = await prisma.deal.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        company: { select: { id: true, name: true } },
        contact: { select: { id: true, name: true } },
      },
    });

    const grouped: Record<string, typeof deals> = {
      LEAD: [],
      CONTACTED: [],
      NEGOTIATION: [],
      WON: [],
      LOST: [],
    };

    // Masukin masing-masing deal ke grup-nya
    deals.forEach(deal => {
      grouped[deal.status].push(deal);
    });

    return grouped;
  }
}

