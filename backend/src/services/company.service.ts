/**
 * DealFlow - CRM & Sales Pipeline Management
 * Developed by Adi Suswiantara
 * 
 * "Code with heart, build with logic."
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class CompanyService {
  // Fungsi buat nyari semua perusahaan, udah include paging ama search juga
  async findAll(page: number = 1, limit: number = 10, search?: string) {
    const skip = (page - 1) * limit;
    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { industry: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [data, total] = await Promise.all([
      prisma.company.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { contacts: true, deals: true } },
        },
      }),
      prisma.company.count({ where }),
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

  // Cari satu perusahaan detail lewat ID, sekalian ambil kontak ama deal-nya
  async findById(id: string) {
    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        contacts: true,
        deals: { include: { contact: true } },
        _count: { select: { contacts: true, deals: true } },
      },
    });

    if (!company) throw new Error('Company not found');
    return company;
  }

  // Simpan data perusahaan baru ke DB
  async create(data: {
    name: string;
    industry?: string;
    email?: string;
    phone?: string;
    address?: string;
  }) {
    return prisma.company.create({ data });
  }

  // Update info perusahaan yang udah ada bedasarkan ID-nya
  async update(
    id: string,
    data: {
      name?: string;
      industry?: string;
      email?: string;
      phone?: string;
      address?: string;
    }
  ) {
    const company = await prisma.company.findUnique({ where: { id } });
    if (!company) throw new Error('Company not found');

    return prisma.company.update({ where: { id }, data });
  }

  // Hapus data perusahaan selamanya dari sistem
  async delete(id: string) {
    const company = await prisma.company.findUnique({ where: { id } });
    if (!company) throw new Error('Company not found');

    return prisma.company.delete({ where: { id } });
  }

  // Ambil list pendek perusahaan buat dropdown pilih-pilih
  async getAll() {
    return prisma.company.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    });
  }
}

