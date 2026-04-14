/**
 * DealFlow - CRM & Sales Pipeline Management
 * Developed by Adi Suswiantara
 * 
 * "Code with heart, build with logic."
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ContactService {
  // Fungsi nyari semua kontak person, bisa difilter bedasarkan search kata kunci ama perusahaannya
  async findAll(page: number = 1, limit: number = 10, search?: string, companyId?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (companyId) {
      where.companyId = companyId;
    }

    const [data, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          company: { select: { id: true, name: true } },
          _count: { select: { deals: true } },
        },
      }),
      prisma.contact.count({ where }),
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

  // Ambil detail lengkap satu kontak bedasarkan ID-nya
  async findById(id: string) {
    const contact = await prisma.contact.findUnique({
      where: { id },
      include: {
        company: true,
        deals: true,
      },
    });

    if (!contact) throw new Error('Contact not found');
    return contact;
  }

  // Tambah kontak person baru dan hubungin ke perusahaannya
  async create(data: {
    name: string;
    email?: string;
    position?: string;
    phone?: string;
    companyId: string;
  }) {
    const company = await prisma.company.findUnique({ where: { id: data.companyId } });
    if (!company) throw new Error('Company not found');

    return prisma.contact.create({
      data,
      include: { company: { select: { id: true, name: true } } },
    });
  }

  // Update info kontak person yang udah terdaftar
  async update(
    id: string,
    data: {
      name?: string;
      email?: string;
      position?: string;
      phone?: string;
      companyId?: string;
    }
  ) {
    const contact = await prisma.contact.findUnique({ where: { id } });
    if (!contact) throw new Error('Contact not found');

    // Kalo perusahaannya mau diganti, cek dulu perusahaannya beneran ada apa gak
    if (data.companyId) {
      const company = await prisma.company.findUnique({ where: { id: data.companyId } });
      if (!company) throw new Error('Company not found');
    }

    return prisma.contact.update({
      where: { id },
      data,
      include: { company: { select: { id: true, name: true } } },
    });
  }

  // Hapus data kontak permanen (gak bisa balik lagi ya)
  async delete(id: string) {
    const contact = await prisma.contact.findUnique({ where: { id } });
    if (!contact) throw new Error('Contact not found');

    return prisma.contact.delete({ where: { id } });
  }

  // Ambil list semua person yang kerja di satu perusahaan buat dropdown pilih-pilih
  async getByCompany(companyId: string) {
    return prisma.contact.findMany({
      where: { companyId },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, position: true },
    });
  }
}

