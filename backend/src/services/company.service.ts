import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class CompanyService {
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

  async create(data: {
    name: string;
    industry?: string;
    email?: string;
    phone?: string;
    address?: string;
  }) {
    return prisma.company.create({ data });
  }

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

  async delete(id: string) {
    const company = await prisma.company.findUnique({ where: { id } });
    if (!company) throw new Error('Company not found');

    return prisma.company.delete({ where: { id } });
  }

  async getAll() {
    return prisma.company.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    });
  }
}
